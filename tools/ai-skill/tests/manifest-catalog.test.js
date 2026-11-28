'use strict';
// N1 regression: catalogIds() must expose semantic components only.
//
// contracts/WD*.yaml also registers the 18-A row variant (WDListRowWithAccessory, with a
// top-level `family: WDListRow`). The extractor already skips variants; catalogIds used to
// only count files, so coverage.components.specOnly became 39 while the catalog has 38.
// These assertions are the executable version of that rule, and they do not depend on any
// previously generated artifact except the optional end-to-end check against the built Core
// package (which is skipped, loudly, when the package has not been built yet).

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const TOOL_ROOT = path.resolve(__dirname, '..');
const DESIGN_ROOT = path.resolve(TOOL_ROOT, '..', '..');
const { catalogIds } = require('../lib/manifest.js');
const { parseYaml } = require('../lib/simple-yaml.js');

const CONTRACTS = path.join(DESIGN_ROOT, 'contracts');
const CORE_MANIFEST = path.join(DESIGN_ROOT, 'ai', 'skill', 'core', 'dist', 'wisdom-page-core', 'manifest.json');
const VARIANT_ID = 'WDListRowWithAccessory';
const SEMANTIC_COUNT = 38;

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }

function contractEntries() {
  return fs.readdirSync(CONTRACTS).filter((name) => /^WD.*\.yaml$/.test(name)).sort().map((name) => {
    const file = path.join(CONTRACTS, name);
    return { name, id: name.replace(/\.yaml$/, ''), document: parseYaml(fs.readFileSync(file, 'utf8')) };
  });
}

function isFamilyVariant(document) {
  return document !== null && typeof document === 'object' && !Array.isArray(document)
    && typeof document.family === 'string' && document.family.trim() !== '';
}

test('catalogIds returns the 38 semantic components and skips the 18-A family variant', () => {
  const entries = contractEntries();
  const variants = entries.filter((entry) => isFamilyVariant(entry.document));
  assert.deepStrictEqual(variants.map((entry) => entry.id), [VARIANT_ID], 'expected exactly the 18-A variant to declare a family');
  assert.strictEqual(variants[0].document.family, 'WDListRow', 'the variant must declare the component it belongs to');

  const ids = catalogIds();
  assert.strictEqual(ids.length, SEMANTIC_COUNT, 'catalogIds must return 38 semantic components, got ' + ids.length);
  assert.ok(!ids.includes(VARIANT_ID), 'the 18-A family variant must not be counted as a component (N1)');
  assert.ok(ids.includes('WDListRow'), 'the component that owns the variant must stay');
  assert.ok(ids.includes('WDStatusSelector'), 'the 38th component must be present');
  // Nothing may be dropped silently: every contract file is either a component or a declared variant.
  assert.strictEqual(ids.length + variants.length, entries.length,
    'every contracts/WD*.yaml must be either a semantic component or a declared family variant');
});

test('catalogIds stays sorted, unique, and filename-derived', () => {
  const ids = catalogIds();
  assert.deepStrictEqual(ids.slice().sort(), ids, 'catalogIds must be sorted');
  assert.strictEqual(new Set(ids).size, ids.length, 'catalogIds must not contain duplicates');
  const files = fs.readdirSync(CONTRACTS).filter((name) => /^WD.*\.yaml$/.test(name)).sort();
  for (const id of ids) {
    assert.ok(files.includes(id + '.yaml'), id + ' has no contracts/' + id + '.yaml');
  }
  // The rule must be a family check, not a name allow/deny list: WDListRow.yaml itself has no family.
  const row = contractEntries().find((entry) => entry.id === 'WDListRow');
  assert.ok(!isFamilyVariant(row.document), 'WDListRow must not declare a family');
});

test('Core coverage.components.specOnly equals the semantic count (no off-by-one)', () => {
  if (!fs.existsSync(CORE_MANIFEST)) {
    console.log('SKIP no built Core package at ' + path.relative(DESIGN_ROOT, CORE_MANIFEST));
    return;
  }
  const manifest = JSON.parse(fs.readFileSync(CORE_MANIFEST, 'utf8'));
  const ids = catalogIds();
  assert.strictEqual(manifest.coverage.components.specOnly, ids.length,
    'coverage.components.specOnly must equal catalogIds().length (' + ids.length + '), got ' + manifest.coverage.components.specOnly);
  assert.notStrictEqual(manifest.coverage.components.specOnly, ids.length + 1,
    'the family variant must not add a 39th component to coverage');
  assert.strictEqual(manifest.coverage.components.experimental, 0);
  assert.strictEqual(manifest.coverage.components.verified, 0);
  assert.strictEqual(manifest.coverage.components.unsupported, 0);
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
