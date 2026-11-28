'use strict';
// P1 provenance regression: provider metadata is NOT part of the tracked content hash.
//
// The provider ships in two commits:
//   A = source content (api/WisdomUI.api.json baseline, api-cards/*, capabilities, templates,
//       scaffolder, tools) — what moves when the API moves;
//   B = metadata (provider.json, verification.json, api-cards/SOURCES.json, SNAPSHOT.md), which
//       records provenance: provider.source.commit = A and provider.source.contentHash = hash(A).
// Hashing the metadata made the value self-referential (iOS declared e4397bba for ce8f39d while
// its own tree hashed 2b9f59d), so R1 and R4 in validate_provider.js could never hold together.
// These assertions pin the exclusion set, prove metadata edits cannot change the hash, prove real
// content still does, and recompute the baseline hash from the recorded commit.

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const TOOL_ROOT = path.resolve(__dirname, '..');
const DESIGN_ROOT = path.resolve(TOOL_ROOT, '..', '..');
const IOS_ROOT = path.resolve(DESIGN_ROOT, '..', 'iOS');
const { REPOSITORIES, subtreeHash } = require('../lib/manifest.js');

const IOS_SCOPE = 'ai/skill-provider';
const METADATA = [
  'ai/skill-provider/provider.json',
  'ai/skill-provider/verification.json',
  'ai/skill-provider/api-cards/SOURCES.json',
  'ai/skill-provider/SNAPSHOT.md',
];
const BASELINE = path.join(DESIGN_ROOT, 'ai', 'skill', 'm0', 'baseline.json');
const MAX_BUFFER = 64 * 1024 * 1024;

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }
const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');

function git(args) {
  return spawnSync('git', ['-C', IOS_ROOT, ...args], { encoding: 'buffer', maxBuffer: MAX_BUFFER });
}

// A tiny provider tree with the four metadata files plus real content, without git.
function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'p1-provenance-'));
  const dir = path.join(root, IOS_SCOPE);
  fs.mkdirSync(path.join(dir, 'api-cards'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'templates'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'provider.json'), '{"source":{"commit":"a"}}\n');
  fs.writeFileSync(path.join(dir, 'verification.json'), '{"commands":[]}\n');
  fs.writeFileSync(path.join(dir, 'api-cards', 'SOURCES.json'), '{"baseline":{}}\n');
  fs.writeFileSync(path.join(dir, 'SNAPSHOT.md'), '# snapshot\n');
  fs.writeFileSync(path.join(dir, 'capabilities.json'), '{"groups":{}}\n');
  fs.writeFileSync(path.join(dir, 'api-cards', 'WDButton.main.json'), '{"symbol":"WDButton"}\n');
  fs.writeFileSync(path.join(dir, 'templates', 'task-list.swift'), '// template\n');
  return root;
}
function hashOf(root) {
  return subtreeHash(root, [IOS_SCOPE], REPOSITORIES.ios.exclude);
}

test('REPOSITORIES.ios excludes exactly the provider metadata files', () => {
  const exclude = REPOSITORIES.ios.exclude.slice().sort();
  assert.deepStrictEqual(exclude, METADATA.slice().sort(),
    'the iOS tracked-content hash must exclude exactly the four provenance files');
  for (const entry of exclude) {
    assert.ok(entry.startsWith(IOS_SCOPE + '/'), entry + ' is outside the iOS provider scope');
  }
});

test('metadata edits do not change the hash, content edits do', () => {
  const root = fixture();
  try {
    const baseline = hashOf(root);
    assert.strictEqual(hashOf(root), baseline, 'the subtree hash must be deterministic');
    const metadataRelative = ['provider.json', 'verification.json', 'api-cards/SOURCES.json', 'SNAPSHOT.md'];
    for (const relative of metadataRelative) {
      const file = path.join(root, IOS_SCOPE, relative);
      const original = fs.readFileSync(file);
      fs.appendFileSync(file, '\n<!-- rebaseline edit -->\n');
      assert.strictEqual(hashOf(root), baseline, 'editing metadata must not change the hash: ' + relative);
      fs.writeFileSync(file, original);
    }
    const contentRelative = ['capabilities.json', 'api-cards/WDButton.main.json', 'templates/task-list.swift'];
    for (const relative of contentRelative) {
      const file = path.join(root, IOS_SCOPE, relative);
      const original = fs.readFileSync(file);
      fs.appendFileSync(file, '\n<!-- content edit -->\n');
      assert.notStrictEqual(hashOf(root), baseline, 'editing content must change the hash: ' + relative);
      fs.writeFileSync(file, original);
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('baseline trackedContentHash recomputes from the recorded commit', () => {
  if (!fs.existsSync(path.join(IOS_ROOT, '.git'))) {
    console.log('SKIP iOS checkout not available at ' + IOS_ROOT);
    return;
  }
  const baseline = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
  const record = baseline.repositories.ios;
  const exists = spawnSync('git', ['-C', IOS_ROOT, 'cat-file', '-e', record.commit + '^{commit}']);
  if (exists.status !== 0) {
    console.log('SKIP baseline commit ' + record.commit + ' is not present in this checkout');
    return;
  }
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'p1-provenance-baseline-'));
  try {
    const tarPath = path.join(root, 'tree.tar');
    const archive = spawnSync('git', ['-C', IOS_ROOT, 'archive', '--format=tar', record.commit, IOS_SCOPE], { maxBuffer: MAX_BUFFER });
    assert.strictEqual(archive.status, 0, 'git archive failed: ' + String(archive.stderr));
    fs.writeFileSync(tarPath, archive.stdout);
    const extract = spawnSync('tar', ['-xf', tarPath, '-C', root], { maxBuffer: MAX_BUFFER });
    assert.strictEqual(extract.status, 0, 'tar extract failed: ' + String(extract.stderr));
    const recomputed = hashOf(root);
    assert.strictEqual(recomputed, hashOf(root), 'recomputing the same commit must be stable');
    assert.strictEqual(recomputed, record.trackedContentHash,
      'baseline trackedContentHash must equal the recomputed hash at ' + record.commit);
    // The API snapshot recorded next to it must be the one that commit carries.
    const api = spawnSync('git', ['-C', IOS_ROOT, 'show', record.commit + ':api/WisdomUI.api.json'], { maxBuffer: MAX_BUFFER });
    assert.strictEqual(api.status, 0, 'git show api snapshot failed');
    assert.strictEqual(sha256(api.stdout), record.apiSnapshotSha256,
      'baseline apiSnapshotSha256 must equal the api file at ' + record.commit);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

let failed = 0;
for (const { name, fn } of tests) {
  try {
    fn();
    console.log('PASS ' + name);
  } catch (error) {
    failed += 1;
    console.error('FAIL ' + name + '\n  ' + (error.stack || error.message));
  }
}
if (failed) {
  console.error('\n' + failed + '/' + tests.length + ' tests failed');
  process.exit(1);
}
console.log('\n' + tests.length + '/' + tests.length + ' tests passed');
