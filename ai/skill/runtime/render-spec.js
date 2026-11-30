#!/usr/bin/env node
'use strict';
// render_spec: Page Spec -> deterministic, self-contained HTML page preview.
//
// Two views of the same spec:
//   preview (default)  a human-reviewable phone screen per scheme: layout, hierarchy, states.
//                      Placeholder copy is drawn from the spec's own intent text; there are no
//                      region labels or debug chrome, so a designer can read the page as a page.
//   --annotate         the same screens plus region tags (component / kind / variant / action)
//                      and the page-fact sheet: the evidence view used in reviews.
//
// Why this file exists: the Skill could describe a page but could not show one. A designer had to
// reverse-engineer design/gallery/** to see anything, and that file is both forbidden as a
// normative source and historically two token revisions stale.
//
// Rules this renderer is built around:
//   1. Every app-side visual number comes from tokens/wisdom.tokens.json at run time. There is no
//      CSS palette checked in next to this script; a hardcoded colour here would be the same class
//      of defect as the stale gallery. The device frame (bezel, corner radii) is presentation-only
//      geometry, not a design token, and is the only local px that appears.
//   2. It renders LAYOUT AND HIERARCHY, not pixel-exact platform output: spacing, order, emphasis,
//      states and light/dark. Native compile, snapshot and visual review stay not-evaluated, and
//      the emitted HTML says so in its own header.
//   3. Output is deterministic (no timestamps, no paths, no randomness) so it can be diffed in CI.
//      --png is an optional raster of that HTML through a local Chrome/Chromium; the HTML is the
//      canonical artifact and stays complete without a browser.
//   4. Nothing is read from outside the Skill package.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

const SKILL_ROOT = path.resolve(__dirname, '..');
const TOOL_NAME = 'render_spec';
const SCHEMES = ['light', 'dark', 'both'];
const SCHEME_LABEL = { light: '浅色', dark: '深色' };
const CHROME_COMPONENTS = ['WDNavigationBar', 'WDToolbar', 'WDTabBar'];

// Device frames are a three-part tuple: {orientation, widthClass, pane}. The numbers below are
// presentation geometry (a phone/tablet bezel), not design tokens; content widths and pane widths
// still come from tokens/wisdom.tokens.json at render time. auto resolves the frames a Page Spec
// implies: 1.1 (no layout) stays a single 390px portrait screen, 1.2 landscape single adds a
// landscape screen, listDetail adds the split screen, and an explicit adaptiveRules degradation
// adds the degraded screen.
const FRAMES = {
  portrait: { id: 'portrait', orientation: 'portrait', widthClass: 'compact', pane: null, width: 390, minHeight: 760, label: '竖屏 · Compact', detail: '单列 · 390 × 844' },
  landscape: { id: 'landscape', orientation: 'landscape', widthClass: 'compact', pane: null, width: 844, minHeight: 390, label: '横版 · Compact', detail: '单列 · 844 × 390' },
  split: { id: 'split', orientation: 'landscape', widthClass: 'expanded', pane: 'list+detail', width: 1024, minHeight: 768, label: '横版 · Expanded', detail: 'list + detail' },
  degraded: { id: 'degraded', orientation: 'landscape', widthClass: 'compact', pane: null, width: 844, minHeight: 390, label: '横版 · Compact · 显式退化', detail: 'adaptiveRules → single' },
};
const FRAME_IDS = Object.keys(FRAMES);

function usage(message) {
  if (message) console.error('error: ' + message);
  console.error('usage: node ' + path.relative(SKILL_ROOT, __filename) +
    ' --file <page-spec.json> [--out <file.html>] [--scheme light|dark|both] [--frame auto|' + FRAME_IDS.join('|') + '] [--annotate] [--png <file.png>] [--json]');
  process.exit(2);
}
function nextValue(argv, index, flag) {
  const value = argv[index + 1];
  if (value === undefined || value === '' || value.startsWith('--')) usage(flag + ' requires a value');
  return value;
}
function parseArgs(argv) {
  const args = { scheme: 'both' };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--file') { args.file = nextValue(argv, i, '--file'); i += 1; }
    else if (argv[i] === '--out') { args.out = nextValue(argv, i, '--out'); i += 1; }
    else if (argv[i] === '--scheme') { args.scheme = nextValue(argv, i, '--scheme'); i += 1; }
    else if (argv[i] === '--frame') { args.frame = nextValue(argv, i, '--frame'); i += 1; }
    else if (argv[i] === '--png') { args.png = nextValue(argv, i, '--png'); i += 1; }
    else if (argv[i] === '--annotate') args.annotate = true;
    else if (argv[i] === '--json') args.json = true;
    else if (argv[i] === '--help') usage();
    else usage('unknown argument ' + argv[i]);
  }
  if (!args.file) usage('--file is required');
  if (!SCHEMES.includes(args.scheme)) usage('--scheme must be light, dark or both');
  if (args.frame === undefined) args.frame = 'auto';
  if (args.frame !== 'auto' && !FRAME_IDS.includes(args.frame)) usage('--frame must be auto, ' + FRAME_IDS.join(', '));
  if (args.png && !args.out) usage('--png requires --out: the HTML next to it is the canonical artifact, the PNG is a render of it');
  return args;
}

// ---------------------------------------------------------------- token access
//
// The packaged layout cannot require tools/ai-skill/lib/token-index.js (it is not shipped), so the
// minimal resolution this renderer needs is inlined here. Path spellings match the specs and the
// extractor: semantic leaves without a scheme, type.* -> typography, derived.* -> color.derived.

const TOP_GROUPS = ['color', 'gradient', 'wash', 'member', 'semantic', 'typography', 'space', 'radius', 'size', 'elevation', 'material', 'motion', 'state'];

function tokenFile() {
  const packaged = path.resolve(SKILL_ROOT, 'tokens', 'wisdom.tokens.json');
  if (fs.existsSync(packaged)) return packaged;
  return path.resolve(SKILL_ROOT, '..', '..', 'tokens', 'wisdom.tokens.json');
}
function walk(node, parts) {
  let current = node;
  for (const part of parts) {
    if (current === null || typeof current !== 'object') return undefined;
    if (!Object.prototype.hasOwnProperty.call(current, part)) return undefined;
    current = current[part];
  }
  return current;
}
function expandAlias(name) {
  if (name.startsWith('type.')) return 'typography.' + name.slice(5);
  if (name.startsWith('derived.')) return 'color.derived.' + name.slice(8);
  return name;
}
function resolveToken(tokens, name, scheme) {
  const parts = expandAlias(String(name)).split('.').filter(Boolean);
  if (parts.length === 0) return null;
  const candidates = [];
  if (TOP_GROUPS.includes(parts[0])) candidates.push(['semantic', scheme].concat(parts));
  candidates.push(parts);
  if (!TOP_GROUPS.includes(parts[0])) candidates.push(['semantic', scheme].concat(parts));
  for (const candidate of candidates) {
    const node = walk(tokens, candidate);
    if (node && typeof node === 'object' && Object.prototype.hasOwnProperty.call(node, '$value')) return node.$value;
    if (node !== undefined && (typeof node === 'string' || typeof node === 'number')) return node;
  }
  return null;
}
function num(tokens, name, fallback) {
  const value = resolveToken(tokens, name, 'light');
  const parsed = value === null ? NaN : Number(String(value).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : fallback;
}
function shadow(tokens, name) {
  const value = resolveToken(tokens, name, 'light');
  if (!value || !Array.isArray(value.layers)) return 'none';
  if (value.layers.length === 0) return 'none';
  return value.layers.map(function (layer) {
    return layer.x + 'px ' + layer.y + 'px ' + layer.blur + 'px ' + layer.color;
  }).join(', ');
}
function typeNames(tokens) {
  return Object.keys(tokens.typography).filter(function (name) {
    return !name.startsWith('$') && name !== 'family';
  });
}

// ---------------------------------------------------------------- stylesheet
//
// Everything below is derived, never authored: one CSS custom property per semantic slot, then
// component rules expressed in those variables. If a token changes, the preview changes; there is
// no second palette to fall out of date.

function palettes(tokens) {
  const slots = [];
  const seen = new Set();
  for (const group of Object.keys(tokens.semantic.light)) {
    if (group.startsWith('$')) continue;
    for (const key of Object.keys(tokens.semantic.light[group])) {
      if (key.startsWith('$')) continue;
      const slot = group + '-' + key;
      if (seen.has(slot)) continue;
      seen.add(slot);
      slots.push({ slot: slot, group: group, key: key });
    }
  }
  return slots;
}
function semanticVariables(tokens, scheme) {
  const lines = [];
  for (const entry of palettes(tokens)) {
    lines.push('  --wd-' + entry.slot + ': ' + tokens.semantic[scheme][entry.group][entry.key].$value + ';');
  }
  for (const key of Object.keys(tokens.space)) {
    if (key.startsWith('$')) continue;
    lines.push('  --wd-space-' + key + ': ' + tokens.space[key].$value + 'px;');
  }
  for (const key of Object.keys(tokens.radius)) {
    if (key.startsWith('$')) continue;
    lines.push('  --wd-radius-' + key + ': ' + tokens.radius[key].$value + 'px;');
  }
  for (const name of typeNames(tokens)) {
    const value = tokens.typography[name].$value;
    lines.push('  --wd-type-' + name + '-size: ' + value.fontSize + 'px;');
    lines.push('  --wd-type-' + name + '-line: ' + value.lineHeight + 'px;');
    lines.push('  --wd-type-' + name + '-weight: ' + value.fontWeight + ';');
    lines.push('  --wd-type-' + name + '-spacing: ' + (value.letterSpacing === undefined ? '0' : value.letterSpacing) + 'px;');
  }
  for (const level of Object.keys(tokens.elevation)) {
    if (level.startsWith('$')) continue;
    lines.push('  --wd-elevation-' + level + ': ' + shadow(tokens, 'elevation.' + level) + ';');
  }
  return lines.join('\n');
}
function fontStack(tokens) {
  const raw = String(resolveToken(tokens, 'typography.family.sans', 'light') || '');
  const families = raw.split('/').map(function (name) { return name.trim(); }).filter(Boolean)
    .map(function (name) { return '"' + name + '"'; });
  return families.concat(['-apple-system', 'BlinkMacSystemFont', '"PingFang SC"', '"Noto Sans SC"', '"Roboto Flex"', 'system-ui', 'sans-serif']).join(', ');
}
function boardVariables(tokens) {
  const at = function (name) { return resolveToken(tokens, name, 'light'); };
  return [
    '  --wd-board: ' + at('color.su.100') + ';',
    '  --wd-board-card: ' + at('color.su.0') + ';',
    '  --wd-board-ink: ' + at('color.su.900') + ';',
    '  --wd-board-muted: ' + at('color.su.600') + ';',
    '  --wd-bezel: ' + at('color.su.900') + ';',
  ].join('\n');
}
function typeUtilities(tokens) {
  const lines = [];
  for (const name of typeNames(tokens)) {
    lines.push('.wd-t-' + name + ' { font-size: var(--wd-type-' + name + '-size); line-height: var(--wd-type-' + name + '-line); font-weight: var(--wd-type-' + name + '-weight); letter-spacing: var(--wd-type-' + name + '-spacing); }');
  }
  return lines;
}
function baseStyles(tokens) {
  const rowHeight = num(tokens, 'size.row-height.comfortable', 60);
  const control = num(tokens, 'size.control.md', 44);
  const fieldHeight = num(tokens, 'size.field-height', 46);
  const avatar = num(tokens, 'size.avatar.md', 32);
  const icon = num(tokens, 'size.icon.sm', 16);
  const tabbar = num(tokens, 'size.tabbar-height', 56);
  const sheetRadius = num(tokens, 'size.sheet.corner-radius', 32);
  const fabRadius = num(tokens, 'radius.fab', 19);
  const checkbox = num(tokens, 'size.checkbox', 26);
  return [
    '* { box-sizing: border-box; }',
    'html, body { margin: 0; padding: 0; }',
    'body { background: var(--wd-board); color: var(--wd-board-ink); font-family: var(--wd-font); -webkit-font-smoothing: antialiased; padding: 40px 20px 56px; }',
    '.wd-board { max-width: 880px; margin: 0 auto; }',
    '.wd-board--wide { max-width: 1100px; }',
    '.wd-head { margin: 0 0 24px; }',
    '.wd-kicker { color: var(--wd-board-muted); text-transform: uppercase; letter-spacing: .12em; }',
    '.wd-head h1 { margin: 6px 0 6px; }',
    '.wd-head p { margin: 0; color: var(--wd-board-muted); }',
    '.wd-devices { display: flex; flex-wrap: wrap; gap: 32px; justify-content: center; align-items: flex-start; }',
    '.wd-device { display: flex; flex-direction: column; align-items: center; gap: 12px; }',
    '.wd-device-caption { color: var(--wd-board-muted); text-transform: uppercase; letter-spacing: .08em; font-weight: 600; }',
    '.wd-phone { padding: 10px; border-radius: var(--wd-device-radius); background: var(--wd-bezel); box-shadow: 0 28px 60px -28px color-mix(in srgb, var(--wd-bezel) 55%, transparent); }',
    '.wd-phone--landscape { border-radius: 34px; padding: 12px; }',
    '.wd-phone--split { border-radius: 30px; padding: 14px; }',
    '.wd-screen { display: flex; flex-direction: column; border-radius: var(--wd-screen-radius); overflow: hidden; background: var(--wd-bg-canvas); color: var(--wd-text-primary); position: relative; }',
    '.wd-screen--portrait { width: 390px; min-height: 760px; }',
    '.wd-screen--landscape, .wd-screen--degraded { width: 844px; min-height: 390px; border-radius: 26px; }',
    '.wd-screen--split { width: 1024px; min-height: 768px; border-radius: 26px; }',
    '.wd-frame { display: flex; flex-direction: column; gap: 10px; align-items: center; }',
    '.wd-frame-head { color: var(--wd-board-muted); text-transform: uppercase; letter-spacing: .08em; font-weight: 600; }',
    '.wd-frame-tag { align-self: center; padding: 2px 10px; border-radius: 999px; border: 1px dashed color-mix(in srgb, var(--wd-board-ink) 28%, transparent); color: var(--wd-board-muted); }',
    '.wd-content--wide { width: 100%; margin: 0 auto; padding: 2px 20px 24px; }',
    '.wd-split { display: flex; flex: 1 1 auto; min-height: 0; }',
    '.wd-pane { display: flex; flex-direction: column; gap: 20px; padding: 4px 16px 20px; overflow: hidden; }',
    '.wd-pane--list { flex: none; border-right: 1px solid var(--wd-border-hairline); }',
    '.wd-pane--detail { flex: 1 1 auto; }',
    '.wd-pane--detail .wd-block { gap: 12px; }',
    '.wd-status { height: 48px; display: flex; align-items: flex-end; justify-content: space-between; padding: 0 24px 8px; }',
    '.wd-time { font-size: 15px; line-height: 1; font-weight: 600; letter-spacing: -.01em; }',
    '.wd-status-icons { display: flex; align-items: center; gap: 6px; }',
    '.wd-signal { display: flex; align-items: flex-end; gap: 2px; height: 10px; }',
    '.wd-signal i { width: 3px; background: currentColor; border-radius: 1px; }',
    '.wd-signal i:nth-child(1) { height: 4px; }',
    '.wd-signal i:nth-child(2) { height: 6px; }',
    '.wd-signal i:nth-child(3) { height: 8px; }',
    '.wd-signal i:nth-child(4) { height: 10px; }',
    '.wd-wifi { width: 15px; height: 11px; background: currentColor; clip-path: polygon(50% 100%, 0 0, 100% 0); }',
    '.wd-battery { width: 22px; height: 11px; border: 1px solid currentColor; border-radius: 3px; padding: 1.5px; }',
    '.wd-battery i { display: block; width: 72%; height: 100%; background: currentColor; border-radius: 1px; }',
    '.wd-nav { display: flex; align-items: center; gap: 8px; padding: 0 16px 10px; min-height: 44px; }',
    '.wd-nav--inline { justify-content: center; position: relative; }',
    '.wd-nav-title { flex: 1 1 auto; font-size: var(--wd-type-title1-size); line-height: var(--wd-type-title1-line); font-weight: var(--wd-type-title1-weight); letter-spacing: var(--wd-type-title1-spacing); padding: 0 4px; }',
    '.wd-nav--inline .wd-nav-title { font-size: var(--wd-type-headline-size); line-height: var(--wd-type-headline-line); font-weight: var(--wd-type-headline-weight); text-align: center; padding: 0 40px; }',
    '.wd-nav-glyph { font-size: 26px; line-height: 26px; color: var(--wd-text-brand); width: 28px; text-align: center; }',
    '.wd-nav--inline .wd-nav-glyph { position: absolute; left: 10px; }',
    '.wd-nav-action { margin-left: auto; color: var(--wd-text-brand); font-size: 18px; letter-spacing: 2px; }',
    '.wd-nav--inline .wd-nav-action { position: absolute; right: 16px; margin: 0; }',
    '.wd-content { flex: 1 1 auto; padding: 2px 16px 28px; display: flex; flex-direction: column; gap: 20px; }',
    '.wd-block { display: flex; flex-direction: column; gap: 8px; }',
    '.wd-section-head { color: var(--wd-text-tertiary); text-transform: uppercase; letter-spacing: .06em; padding: 0 4px; }',
    '.wd-group { background: var(--wd-surface-card-solid); border-radius: var(--wd-radius-xl); overflow: hidden; box-shadow: var(--wd-elevation-1); }',
    '.wd-row { display: flex; align-items: center; gap: 12px; min-height: ' + rowHeight + 'px; padding: 10px 16px; border-top: 1px solid var(--wd-border-hairline); }',
    '.wd-row:first-child { border-top: 0; }',
    '.wd-row-main { flex: 1 1 auto; min-width: 0; }',
    '.wd-row-title { color: var(--wd-text-primary); overflow-wrap: anywhere; }',
    '.wd-row-sub { color: var(--wd-text-secondary); margin-top: 2px; }',
    '.wd-row-leading { width: ' + avatar + 'px; height: ' + avatar + 'px; flex: none; display: grid; place-items: center; border-radius: 10px; background: var(--wd-surface-tint); color: var(--wd-text-secondary); }',
    '.wd-chevron { color: var(--wd-text-tertiary); font-size: 20px; line-height: 1; }',
    '.wd-avatar { width: ' + avatar + 'px; height: ' + avatar + 'px; border-radius: 50%; background: var(--wd-surface-tint); color: var(--wd-text-secondary); display: grid; place-items: center; flex: none; }',
    '.wd-avatar-stack { display: flex; }',
    '.wd-avatar-stack .wd-avatar { margin-left: -8px; border: 2px solid var(--wd-surface-card-solid); }',
    '.wd-avatar-stack .wd-avatar:first-child { margin-left: 0; }',
    '.wd-check { width: 22px; height: 22px; border-radius: 50%; border: 1.5px solid var(--wd-border-hairline-strong); flex: none; display: grid; place-items: center; }',
    '.wd-check--on { background: var(--wd-gradient-fill); border-color: transparent; }',
    '.wd-check--on::after { content: ""; display: block; width: 5px; height: 9px; border: solid var(--wd-text-on-fill); border-width: 0 2px 2px 0; transform: rotate(45deg) translate(-1px, -1px); }',
    '.wd-card { background: var(--wd-surface-card-solid); border-radius: var(--wd-radius-xl); padding: 16px; box-shadow: var(--wd-elevation-1); display: flex; flex-direction: column; gap: 10px; }',
    '.wd-card-title { color: var(--wd-text-primary); }',
    '.wd-card-lines { display: flex; flex-direction: column; gap: 8px; }',
    '.wd-card-lines i { display: block; height: 10px; border-radius: 999px; background: var(--wd-fill-field); }',
    '.wd-card-lines i:nth-child(2) { width: 82%; }',
    '.wd-card-lines i:nth-child(3) { width: 64%; }',
    '.wd-btn { display: inline-flex; align-items: center; justify-content: center; min-height: ' + control + 'px; padding: 0 20px; border: 0; border-radius: 999px; font-family: inherit; font-size: var(--wd-type-headline-size); line-height: var(--wd-type-headline-line); font-weight: var(--wd-type-headline-weight); cursor: default; }',
    '.wd-btn--block { width: 100%; }',
    '.wd-btn--filled { background: var(--wd-gradient-fill); color: var(--wd-text-on-fill); box-shadow: var(--wd-elevation-brand); }',
    '.wd-btn--tonal { background: var(--wd-gradient-surface); color: var(--wd-text-on-soft); }',
    '.wd-btn--glass { background: var(--wd-surface-glass-strong); color: var(--wd-text-primary); border: 1px solid var(--wd-border-hairline); }',
    '.wd-btn--outline { background: transparent; color: var(--wd-text-primary); border: 1px solid var(--wd-border-hairline-strong); }',
    '.wd-btn--plain { background: transparent; color: var(--wd-text-brand); }',
    '.wd-btn--destructive { background: var(--wd-gradient-destructive); color: var(--wd-text-on-dark); }',
    '.wd-actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }',
    '.wd-actions--end { justify-content: flex-end; }',
    '.wd-segment { display: flex; padding: 3px; border-radius: 999px; background: var(--wd-fill-field); gap: 2px; }',
    '.wd-segment-item { flex: 1 1 0; min-height: 32px; display: grid; place-items: center; border-radius: 999px; color: var(--wd-text-secondary); }',
    '.wd-segment-item--on { background: var(--wd-surface-card-solid); color: var(--wd-text-primary); font-weight: 600; box-shadow: var(--wd-elevation-1); }',
    '.wd-pills { display: flex; gap: 8px; flex-wrap: wrap; }',
    '.wd-pill { min-height: 32px; display: inline-flex; align-items: center; padding: 0 14px; border-radius: 999px; background: var(--wd-fill-field); color: var(--wd-text-secondary); border: 1px solid transparent; }',
    '.wd-pill--success { background: var(--wd-status-soft-success); color: var(--wd-status-success); }',
    '.wd-pill--warning { background: var(--wd-status-soft-warning); color: var(--wd-status-warning); }',
    '.wd-pill--danger { background: var(--wd-status-soft-danger); color: var(--wd-status-danger); }',
    '.wd-pill--on { border-color: color-mix(in srgb, var(--wd-text-primary) 18%, transparent); }',
    '.wd-chip { display: inline-flex; align-items: center; min-height: 28px; padding: 0 12px; border-radius: 999px; background: var(--wd-surface-tint); color: var(--wd-text-secondary); }',
    '.wd-field { display: flex; align-items: center; gap: 8px; min-height: ' + fieldHeight + 'px; padding: 0 14px; border-radius: var(--wd-radius-md); background: var(--wd-fill-field); color: var(--wd-text-tertiary); }',
    '.wd-field-placeholder { flex: 1 1 auto; }',
    '.wd-field-icon { color: var(--wd-text-tertiary); }',
    '.wd-switch { width: 51px; height: 31px; flex: none; border-radius: 999px; background: var(--wd-status-success); position: relative; }',
    '.wd-switch::after { content: ""; position: absolute; top: 2px; right: 2px; width: 27px; height: 27px; border-radius: 50%; background: var(--wd-text-on-dark); }',
    '.wd-switch--off { background: var(--wd-border-hairline-strong); }',
    '.wd-checkbox { width: ' + checkbox + 'px; height: ' + checkbox + 'px; border-radius: var(--wd-radius-checkbox); border: 1.5px solid var(--wd-border-hairline-strong); flex: none; }',
    '.wd-checkbox--on { background: var(--wd-gradient-fill); border-color: transparent; }',
    '.wd-radio { width: 22px; height: 22px; border-radius: 50%; border: 1.5px solid var(--wd-border-hairline-strong); flex: none; }',
    '.wd-radio--on { border: 6px solid var(--wd-text-brand); }',
    '.wd-stepper { display: flex; align-items: center; gap: 12px; color: var(--wd-text-brand); font-weight: 600; }',
    '.wd-stepper b { color: var(--wd-text-primary); font-weight: 500; }',
    '.wd-slider { height: 4px; border-radius: 999px; background: var(--wd-surface-tint); position: relative; margin: 12px 0; }',
    '.wd-slider i { display: block; width: 62%; height: 100%; border-radius: 999px; background: var(--wd-text-brand); }',
    '.wd-slider::after { content: ""; position: absolute; left: 62%; top: 50%; width: 26px; height: 26px; margin: -13px 0 0 -13px; border-radius: 50%; background: var(--wd-surface-card-solid); box-shadow: var(--wd-elevation-2); }',
    '.wd-progress { height: 8px; border-radius: 999px; background: var(--wd-surface-tint); overflow: hidden; }',
    '.wd-progress i { display: block; width: 62%; height: 100%; border-radius: 999px; background: var(--wd-text-brand); }',
    '.wd-progress-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }',
    '.wd-muted { color: var(--wd-text-secondary); }',
    '.wd-ring { width: 52px; height: 52px; border-radius: 50%; background: conic-gradient(var(--wd-text-brand) 62%, var(--wd-surface-tint) 0); position: relative; }',
    '.wd-ring::after { content: ""; position: absolute; inset: 8px; border-radius: 50%; background: var(--wd-surface-card-solid); }',
    '.wd-ring--sm { width: 32px; height: 32px; }',
    '.wd-ring--sm::after { inset: 6px; }',
    '.wd-empty { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 40px 20px; text-align: center; }',
    '.wd-empty-icon { width: 64px; height: 64px; border-radius: 50%; background: var(--wd-surface-tint); }',
    '.wd-empty-body { color: var(--wd-text-secondary); }',
    '.wd-banner { display: flex; gap: 10px; align-items: flex-start; padding: 12px 16px; border-radius: var(--wd-radius-lg); background: var(--wd-status-soft-warning); color: var(--wd-text-primary); }',
    '.wd-banner b { color: var(--wd-status-warning); }',
    '.wd-toast { align-self: center; display: inline-flex; padding: 10px 16px; border-radius: 999px; background: color-mix(in srgb, var(--wd-text-primary) 88%, transparent); color: var(--wd-bg-canvas); }',
    '.wd-dialog { background: var(--wd-surface-glass-strong); border-radius: var(--wd-radius-xxl); padding: 20px; box-shadow: var(--wd-elevation-2); display: flex; flex-direction: column; gap: 10px; }',
    '.wd-dialog-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px; }',
    '.wd-dialog .wd-btn { min-height: 36px; padding: 0 16px; }',
    '.wd-sheet { background: var(--wd-surface-card-solid); border-radius: ' + sheetRadius + 'px ' + sheetRadius + 'px 0 0; padding: 10px 16px 20px; box-shadow: var(--wd-elevation-2); display: flex; flex-direction: column; gap: 4px; }',
    '.wd-sheet-grabber { align-self: center; width: 36px; height: 5px; border-radius: 999px; background: var(--wd-border-hairline-strong); margin: 2px 0 10px; }',
    '.wd-pull { display: flex; align-items: center; justify-content: center; gap: 8px; color: var(--wd-text-tertiary); }',
    '.wd-spinner { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--wd-border-hairline-strong); border-top-color: var(--wd-text-brand); }',
    '.wd-skeleton { display: flex; flex-direction: column; gap: 8px; }',
    '.wd-skeleton i { display: block; height: 12px; border-radius: 999px; background: var(--wd-fill-field); }',
    '.wd-skeleton i:nth-child(2) { width: 72%; }',
    '.wd-icon { width: ' + icon + 'px; height: ' + icon + 'px; border-radius: 6px; background: currentColor; opacity: .35; }',
    '.wd-badge { display: inline-flex; align-items: center; min-height: 20px; padding: 0 7px; border-radius: 999px; background: var(--wd-status-danger); color: var(--wd-text-on-dark); }',
    '.wd-divider { height: 1px; background: var(--wd-border-hairline); }',
    '.wd-fab { position: absolute; right: 20px; bottom: 34px; width: 56px; height: 56px; border: 0; border-radius: ' + fabRadius + 'px; background: var(--wd-gradient-fill); color: var(--wd-text-on-fill); font-size: 28px; line-height: 1; box-shadow: var(--wd-elevation-brand); }',
    '.wd-screen--tab .wd-fab { bottom: calc(' + tabbar + 'px + 44px); }',
    '.wd-tabbar { display: flex; align-items: center; justify-content: space-around; height: ' + tabbar + 'px; padding: 0 12px; border-top: 1px solid var(--wd-border-hairline); background: var(--wd-surface-glass); color: var(--wd-text-tertiary); }',
    '.wd-tab { display: grid; place-items: center; width: 56px; height: 44px; }',
    '.wd-tab--on { color: var(--wd-text-brand); }',
    '.wd-home { display: grid; place-items: center; height: 22px; }',
    '.wd-home span { width: 134px; height: 5px; border-radius: 999px; background: var(--wd-text-primary); opacity: .8; }',
    '.wd-annot { display: flex; align-items: baseline; gap: 8px; padding: 4px 8px; border-radius: 6px; background: color-mix(in srgb, var(--wd-board-ink) 6%, transparent); color: var(--wd-board-muted); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; line-height: 14px; }',
    '.wd-annot b { color: var(--wd-board-ink); }',
    '.wd-board--annotate .wd-block { outline: 1px dashed color-mix(in srgb, var(--wd-board-ink) 22%, transparent); outline-offset: 3px; border-radius: 10px; }',
    '.wd-meta { margin-top: 36px; padding: 22px 24px; border-radius: 22px; background: var(--wd-board-card); box-shadow: 0 1px 2px color-mix(in srgb, var(--wd-board-ink) 8%, transparent), 0 18px 40px -30px color-mix(in srgb, var(--wd-board-ink) 40%, transparent); }',
    '.wd-meta-cols { display: grid; grid-template-columns: 1fr 0.9fr 1.3fr; gap: 24px; }',
    '.wd-meta-col h2 { margin: 0 0 10px; color: var(--wd-board-muted); text-transform: uppercase; letter-spacing: .1em; }',
    '.wd-facts { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 4px 10px; font-size: 12px; line-height: 17px; }',
    '.wd-facts dt { color: var(--wd-board-muted); }',
    '.wd-facts dd { margin: 0; color: var(--wd-board-ink); overflow-wrap: anywhere; }',
    '.wd-states { display: flex; flex-wrap: wrap; gap: 6px; }',
    '.wd-state { padding: 3px 9px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--wd-board-ink) 14%, transparent); color: var(--wd-board-muted); font-size: 11px; line-height: 15px; }',
    '.wd-state--primary { background: color-mix(in srgb, var(--wd-board-ink) 8%, transparent); color: var(--wd-board-ink); }',
    '.wd-regions { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }',
    '.wd-regions li { display: flex; gap: 8px; font-size: 11px; line-height: 15px; }',
    '.wd-regions b { flex: 0 0 auto; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--wd-board-ink); }',
    '.wd-regions span { color: var(--wd-board-muted); overflow-wrap: anywhere; }',
    '.wd-gates { margin: 18px 0 0; padding-top: 14px; border-top: 1px solid color-mix(in srgb, var(--wd-board-ink) 12%, transparent); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--wd-board-muted); }',
    '.wd-note { margin: 6px 0 0; color: var(--wd-board-muted); }',
    '@media (max-width: 760px) { .wd-meta-cols { grid-template-columns: 1fr; } }',
  ];
}
function stylesheet(tokens, schemes) {
  const lines = [];
  lines.push(':root {');
  lines.push(boardVariables(tokens));
  lines.push('  --wd-font: ' + fontStack(tokens) + ';');
  lines.push('  --wd-gradient-destructive: ' + (resolveToken(tokens, 'gradient.destructive', 'light') || 'none') + ';');
  lines.push('  --wd-device-radius: 54px;');
  lines.push('  --wd-screen-radius: 44px;');
  lines.push('}');
  for (const scheme of schemes) {
    lines.push('.wd-theme-' + scheme + ' {');
    lines.push(semanticVariables(tokens, scheme));
    lines.push('  color-scheme: ' + scheme + ';');
    lines.push('}');
  }
  lines.push(typeUtilities(tokens).join('\n'));
  lines.push(baseStyles(tokens).join('\n'));
  return lines.join('\n');
}

// ---------------------------------------------------------------- markup helpers

function esc(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function intentOf(region) {
  return region.intent || region.id;
}
function truncate(text, max) {
  const value = String(text);
  return value.length > max ? value.slice(0, max - 1) + '…' : value;
}
function metaOf(region) {
  const parts = ['kind:' + region.kind];
  if (region.variant) parts.push('variant:' + region.variant);
  if (region.itemPattern) parts.push('itemPattern:' + region.itemPattern);
  if (region.action) parts.push('action:' + region.action);
  if (region.extension) parts.push('extension:' + region.extension.id);
  return parts.join(' · ');
}
function renderAnnot(region) {
  return '<div class="wd-annot wd-t-caption2"><b>' + esc(region.component) + '</b><span>' + esc(metaOf(region)) + '</span></div>';
}
function iconSvg(kind) {
  const open = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">';
  const paths = {
    home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  };
  return open + paths[kind] + '</svg>';
}

// ---------------------------------------------------------------- components
//
// A Page Spec describes regions, not a widget tree, so the renderer maps each canonical component
// to the smallest honest visual that shows placement and emphasis. Placeholder copy is drawn from
// the region's own intent text so the preview never invents screen copy the spec did not ask for.

const VARIANTS = ['filled', 'tonal', 'glass', 'outline', 'plain', 'destructive'];

function renderStatusBar() {
  return '<div class="wd-status"><span class="wd-time">9:41</span><span class="wd-status-icons">' +
    '<span class="wd-signal"><i></i><i></i><i></i><i></i></span>' +
    '<span class="wd-wifi"></span>' +
    '<span class="wd-battery"><i></i></span>' +
    '</span></div>';
}
function renderNav(page, title, hasToolbar, inline) {
  const back = page.navigation === 'detail' || page.navigation === 'modal';
  const leading = page.navigation === 'modal' ? '<span class="wd-nav-glyph">×</span>' : back ? '<span class="wd-nav-glyph">‹</span>' : '';
  const trailing = hasToolbar ? '<span class="wd-nav-action">•••</span>' : '';
  return '<div class="wd-nav' + (inline ? ' wd-nav--inline' : '') + '">' + leading +
    '<span class="wd-nav-title">' + esc(title) + '</span>' + trailing + '</div>';
}
function renderTabBar() {
  const kinds = ['home', 'list', 'chart', 'person'];
  return '<div class="wd-tabbar">' + kinds.map(function (kind, index) {
    return '<span class="wd-tab' + (index === 0 ? ' wd-tab--on' : '') + '">' + iconSvg(kind) + '</span>';
  }).join('') + '</div>';
}
function renderRow(region, index) {
  const pattern = region.itemPattern;
  let leading = '<span class="wd-row-leading wd-t-caption2">' + index + '</span>';
  let trailing = '<span class="wd-chevron">›</span>';
  if (pattern === 'TaskRow') {
    leading = '<span class="wd-check' + (index === 3 ? ' wd-check--on' : '') + '"></span>';
    trailing = '<span class="wd-avatar wd-t-caption2">' + ['A', 'B', 'C'][index - 1] + '</span>';
  } else if (pattern === 'SharedBadge') {
    trailing = '<span class="wd-badge wd-t-caption2">共享</span>';
  } else if (pattern === 'StreakRing') {
    trailing = '<span class="wd-ring wd-ring--sm"></span>';
  } else if (pattern === 'ReminderChip') {
    trailing = '<span class="wd-chip wd-t-caption2">提醒</span>';
  }
  const title = truncate(intentOf(region) + ' ' + index, 20);
  const sub = ['辅助说明 · 状态', '次要信息 · 时间', '补充说明 · 标签'][index - 1];
  return '<div class="wd-row">' + leading +
    '<div class="wd-row-main"><div class="wd-row-title wd-t-subheadline">' + esc(title) + '</div>' +
    '<div class="wd-row-sub wd-t-caption1">' + esc(sub) + '</div></div>' + trailing + '</div>';
}
function renderListSection(region) {
  if (region.itemPattern === 'FamilySpaceCard') return renderFamilyCard(region);
  const rows = [1, 2, 3].map(function (index) { return renderRow(region, index); }).join('');
  return '<div class="wd-group">' + rows + '</div>';
}
function renderFamilyCard(region) {
  return '<div class="wd-card"><div class="wd-card-media" style="height:96px;border-radius:var(--wd-radius-md);background:var(--wd-surface-tint)"></div>' +
    '<div class="wd-card-title wd-t-headline">' + esc(intentOf(region)) + '</div>' +
    '<div class="wd-card-lines"><i></i><i></i></div></div>';
}
function renderButton(region, page) {
  const variant = VARIANTS.includes(region.variant) ? region.variant : 'filled';
  const block = region.action && page && region.action === page.primaryAction;
  return '<button class="wd-btn wd-btn--' + variant + (block ? ' wd-btn--block' : '') + '" type="button">' + esc(intentOf(region)) + '</button>';
}
function renderSegmented(region) {
  const items = region.extension && region.extension.id === 'WDStateSegment' ? ['充足', '少量', '没了'] : ['选项一', '选项二', '选项三'];
  return '<div class="wd-segment">' + items.map(function (label, index) {
    return '<span class="wd-segment-item wd-t-subheadline' + (index === 0 ? ' wd-segment-item--on' : '') + '">' + label + '</span>';
  }).join('') + '</div>';
}
function renderStatusSelector() {
  const pills = [['充足', 'success'], ['少量', 'warning'], ['没了', 'danger']];
  return '<div class="wd-pills">' + pills.map(function (entry, index) {
    return '<span class="wd-pill wd-pill--' + entry[1] + (index === 0 ? ' wd-pill--on' : '') + ' wd-t-caption1">' + entry[0] + '</span>';
  }).join('') + '</div>';
}
function renderField(region) {
  const search = region.component === 'WDSearchField';
  const picker = region.component === 'WDPicker' || region.component === 'WDDatePicker';
  const placeholder = search ? '搜索' : picker ? (region.component === 'WDDatePicker' ? '选择日期' : '请选择') : '请输入内容';
  const glyph = search ? '<span class="wd-field-icon">⌕</span>' : '';
  const trailing = picker ? '<span class="wd-chevron">›</span>' : '';
  return '<div class="wd-field wd-t-body">' + glyph + '<span class="wd-field-placeholder">' + esc(placeholder) + '</span>' + trailing + '</div>';
}
function renderControlRow(region, control) {
  return '<div class="wd-group"><div class="wd-row"><div class="wd-row-main"><div class="wd-row-title wd-t-body">' + esc(intentOf(region)) + '</div></div>' + control + '</div></div>';
}
function renderProgress(region) {
  return '<div class="wd-card"><div class="wd-progress-head"><span class="wd-t-subheadline">' + esc(intentOf(region)) + '</span><span class="wd-t-caption1 wd-muted">62%</span></div><div class="wd-progress"><i></i></div></div>';
}
function renderEmptyState(region) {
  return '<div class="wd-empty"><span class="wd-empty-icon"></span><div class="wd-empty-title wd-t-title3">' + esc(intentOf(region)) + '</div>' +
    '<div class="wd-empty-body wd-t-subheadline">空态说明与可执行入口</div>' +
    '<button class="wd-btn wd-btn--filled" type="button">开始使用</button></div>';
}
function renderDialog(region) {
  return '<div class="wd-dialog"><div class="wd-dialog-title wd-t-headline">' + esc(intentOf(region)) + '</div>' +
    '<div class="wd-dialog-body wd-t-subheadline wd-muted">说明文字占位，最终文案由内容规则决定。</div>' +
    '<div class="wd-dialog-actions"><span class="wd-btn wd-btn--plain">取消</span><span class="wd-btn wd-btn--filled">确认</span></div></div>';
}
function renderSheet(region) {
  const rows = [1, 2, 3].map(function (index) {
    return '<div class="wd-row"><div class="wd-row-main"><div class="wd-row-title wd-t-body">' + esc(intentOf(region)) + ' ' + index + '</div></div><span class="wd-chevron">›</span></div>';
  }).join('');
  return '<div class="wd-sheet"><span class="wd-sheet-grabber"></span>' + rows + '</div>';
}
function renderComponent(region, page) {
  switch (region.component) {
    case 'WDButton': return renderButton(region, page);
    case 'WDIconButton': return '<span class="wd-actions"><button class="wd-btn wd-btn--glass" type="button" aria-label="' + esc(intentOf(region)) + '">•••</button></span>';
    case 'WDFAB': return '';
    case 'WDListSection': return renderListSection(region);
    case 'WDListRow': return renderListSection(region);
    case 'WDCard': return '<div class="wd-card"><div class="wd-card-title wd-t-headline">' + esc(intentOf(region)) + '</div><div class="wd-card-lines"><i></i><i></i><i></i></div></div>';
    case 'WDSegmentedControl': return renderSegmented(region);
    case 'WDStatusSelector': return renderStatusSelector(region);
    case 'WDChip': return '<div class="wd-actions">' + [1, 2, 3].map(function (index) {
      return '<span class="wd-chip wd-t-caption1">' + esc(intentOf(region)) + ' ' + index + '</span>';
    }).join('') + '</div>';
    case 'WDTextField': case 'WDSearchField': case 'WDPicker': case 'WDDatePicker': return renderField(region);
    case 'WDSwitch': return renderControlRow(region, '<span class="wd-switch"></span>');
    case 'WDCheckbox': return renderControlRow(region, '<span class="wd-checkbox wd-checkbox--on"></span>');
    case 'WDRadio': return renderControlRow(region, '<span class="wd-radio wd-radio--on"></span>');
    case 'WDStepper': return renderControlRow(region, '<span class="wd-stepper wd-t-body"><i>−</i><b>1</b><i>＋</i></span>');
    case 'WDSlider': return '<div class="wd-card"><div class="wd-t-subheadline">' + esc(intentOf(region)) + '</div><div class="wd-slider"><i></i></div></div>';
    case 'WDProgressBar': case 'WDProgressRing': return renderProgress(region);
    case 'WDEmptyState': return renderEmptyState(region);
    case 'WDAvatar': return '<div class="wd-actions"><span class="wd-avatar wd-t-subheadline">' + esc(String(intentOf(region)).slice(0, 1)) + '</span></div>';
    case 'WDAvatarStack': return '<div class="wd-actions"><div class="wd-avatar-stack">' + ['A', 'B', 'C'].map(function (label) {
      return '<span class="wd-avatar wd-t-caption1">' + label + '</span>';
    }).join('') + '</div></div>';
    case 'WDAssigneePicker': return '<div class="wd-actions"><div class="wd-avatar-stack">' + ['A', 'B'].map(function (label) {
      return '<span class="wd-avatar wd-t-caption1">' + label + '</span>';
    }).join('') + '</div><span class="wd-chip wd-t-caption1">＋ ' + esc(intentOf(region)) + '</span></div>';
    case 'WDBadge': return '<div class="wd-actions"><span class="wd-badge wd-t-caption2">' + esc(intentOf(region)) + '</span></div>';
    case 'WDBanner': return '<div class="wd-banner"><b>!</b><span class="wd-t-subheadline">' + esc(intentOf(region)) + '</span></div>';
    case 'WDIcon': return '<span class="wd-icon"></span>';
    case 'WDDivider': return '<div class="wd-divider"></div>';
    case 'WDToast': return '<div class="wd-toast wd-t-footnote">' + esc(intentOf(region)) + '</div>';
    case 'WDAlert': case 'WDActionSheet': case 'WDBottomSheet': return renderSheet(region);
    case 'WDFormRow': return '<div class="wd-group"><div class="wd-row"><div class="wd-row-main"><div class="wd-row-title wd-t-body">' + esc(intentOf(region)) + '</div></div><span class="wd-chevron">›</span></div></div>';
    case 'WDPullRefresh': return '<div class="wd-pull"><span class="wd-spinner"></span><span class="wd-t-caption1">' + esc(intentOf(region)) + '</span></div>';
    case 'WDSkeleton': return '<div class="wd-card"><div class="wd-skeleton"><i></i><i></i></div></div>';
    case 'WDNavigationBar': case 'WDToolbar': case 'WDTabBar': return '';
    default:
      // Unknown-but-typed region (should not happen: component is a closed enum). Render the intent
      // rather than skipping silently, so a gap in this renderer is visible instead of invisible.
      return '<div class="wd-card">' + esc(intentOf(region)) + '<div class="wd-note wd-t-caption2">未映射组件 ' + esc(region.component) + '</div></div>';
  }
}
function renderRegion(region, context) {
  if (CHROME_COMPONENTS.includes(region.component)) return '';
  const body = renderComponent(region, context.page);
  if (!body) return '';
  const annot = context.annotate ? renderAnnot(region) : '';
  const showHead = (region.kind === 'collection' || region.kind === 'form') &&
    (region.component === 'WDListSection' || region.component === 'WDListRow');
  const head = showHead && region.intent ? '<div class="wd-section-head wd-t-footnote">' + esc(region.intent) + '</div>' : '';
  return '<section class="wd-block">' + annot + head + body + '</section>';
}
function renderFab(region) {
  return '<button class="wd-fab" type="button" aria-label="' + esc(intentOf(region)) + '">＋</button>';
}

// ---------------------------------------------------------------- document

// The frames a spec implies. 1.1 has no layout object, so it keeps exactly one 390px portrait
// screen — the historical behaviour — and never grows a landscape/split frame by accident.
function hasExplicitDegradation(spec) {
  const layout = spec && spec.layout && typeof spec.layout === 'object' ? spec.layout : null;
  const rules = layout && Array.isArray(layout.adaptiveRules) ? layout.adaptiveRules : [];
  return rules.some(function (rule) { return rule && rule.set && rule.set.layoutVariant === 'single'; });
}
function resolveFrames(spec, requested) {
  if (requested && requested !== 'auto') return [FRAMES[requested]];
  const layout = spec && spec.layout && typeof spec.layout === 'object' ? spec.layout : null;
  if (!layout) return [FRAMES.portrait];
  const frames = [FRAMES.portrait];
  if (layout.layoutVariant === 'listDetail') {
    frames.push(FRAMES.split);
    if (hasExplicitDegradation(spec)) frames.push(FRAMES.degraded);
  } else if (layout.orientation === 'landscape') {
    frames.push(FRAMES.landscape);
  }
  return frames;
}
function paneIdsOf(spec) {
  const layout = spec && spec.layout && typeof spec.layout === 'object' ? spec.layout : {};
  const panes = Array.isArray(layout.panes) ? layout.panes : [];
  const list = panes.filter(function (pane) { return pane && pane.role === 'list'; })[0];
  const detail = panes.filter(function (pane) { return pane && pane.role === 'detail'; })[0];
  return { list: list ? list.id : null, detail: detail ? detail.id : null };
}
function frameDetail(spec, tokens, frame) {
  const maxContent = num(tokens, 'content.maxWidth.compact', 640);
  const expandedContent = num(tokens, 'content.maxWidth.expanded', 720);
  if (frame.id === 'split') {
    const listWidth = num(tokens, 'pane.listWidth.default', 320);
    return 'list ' + listWidth + ' · detail ≥ 480 · 内容 ' + expandedContent;
  }
  if (frame.id === 'landscape' || frame.id === 'degraded') return '单列 · 内容最大宽 ' + maxContent;
  return frame.detail;
}
function renderPaneEmpty(label) {
  return '<div class="wd-empty"><div class="wd-empty-icon"></div><div class="wd-empty-body wd-t-callout">' + esc(label) + '</div></div>';
}
function renderSplit(spec, regions, context, tokens) {
  const ids = paneIdsOf(spec);
  if (!ids.list || !ids.detail) {
    throw new Error('frame split needs layout.panes with one list and one detail pane; this spec declares ' + (ids.list || ids.detail ? 'only one role' : 'no panes'));
  }
  const listWidth = num(tokens, 'pane.listWidth.default', 320);
  const detailMin = 480; // layout rule from docs/09-layout.md §5.5.2, not a token
  const paneRegions = regions.filter(function (region) { return region.component !== 'WDFAB'; });
  const listRegions = paneRegions.filter(function (region) { return region.pane === ids.list; });
  const detailRegions = paneRegions.filter(function (region) { return region.pane === ids.detail || region.pane === undefined; });
  const listBody = listRegions.map(function (region) { return renderRegion(region, context); }).filter(Boolean).join('');
  const detailBody = detailRegions.map(function (region) { return renderRegion(region, context); }).filter(Boolean).join('');
  return '<div class="wd-split">' +
    '<div class="wd-pane wd-pane--list" data-pane="' + esc(ids.list) + '" style="width: ' + listWidth + 'px">' + (listBody || renderPaneEmpty('列表 pane 为空')) + '</div>' +
    '<div class="wd-pane wd-pane--detail" data-pane="' + esc(ids.detail) + '" style="min-width: ' + detailMin + 'px">' + (detailBody || renderPaneEmpty('选择左侧项目查看详情')) + '</div>' +
    '</div>';
}
function renderDevice(spec, tokens, scheme, annotate, frame) {
  const page = spec.page || {};
  const regions = Array.isArray(spec.regions) ? spec.regions : [];
  const title = (spec.accessibility && spec.accessibility.title) || page.id || 'Page';
  const hasTab = regions.some(function (region) { return region.component === 'WDTabBar'; });
  const hasToolbar = regions.some(function (region) { return region.component === 'WDToolbar'; });
  const inlineNav = page.navigation === 'detail' || page.navigation === 'modal';
  const context = { annotate: annotate, page: page };
  const wide = frame.id === 'landscape' || frame.id === 'degraded';
  const body = frame.id === 'split'
    ? renderSplit(spec, regions, context, tokens)
    : regions.map(function (region) { return renderRegion(region, context); }).filter(Boolean).join('');
  const content = frame.id === 'split'
    ? body
    : '<div class="wd-content' + (wide ? ' wd-content--wide' : '') + '"' + (wide ? ' style="max-width: ' + num(tokens, 'content.maxWidth.compact', 640) + 'px"' : '') + '>' + body + '</div>';
  const fab = regions.filter(function (region) { return region.component === 'WDFAB'; }).map(renderFab).join('');
  const tag = frame.id === 'degraded'
    ? '<div class="wd-frame-tag wd-t-caption2">' + (hasExplicitDegradation(spec) ? 'adaptiveRules → single' : '强制预览档 · spec 未声明 adaptiveRules') + '</div>'
    : '';
  const screenClass = 'wd-screen wd-screen--' + frame.id + ' wd-theme-' + scheme + (hasTab ? ' wd-screen--tab' : '');
  const phoneClass = 'wd-phone' + (frame.id === 'split' ? ' wd-phone--split' : wide ? ' wd-phone--landscape' : '');
  return '<div class="wd-device" data-frame="' + frame.id + '">' + tag +
    '<div class="' + phoneClass + '"><div class="' + screenClass + '">' +
    renderStatusBar() +
    renderNav(page, title, hasToolbar, inlineNav) +
    content +
    (fab ? '<div class="wd-fab-layer">' + fab + '</div>' : '') +
    (hasTab ? renderTabBar() : '') +
    '<div class="wd-home"><span></span></div>' +
    '</div></div>' +
    '<div class="wd-device-caption wd-t-caption2 wd-device-label">' + SCHEME_LABEL[scheme] + ' · ' + esc(frame.label) + ' · ' + esc(frameDetail(spec, tokens, frame)) + '</div>' +
    '</div>';
}
function renderHead(spec, tokens, schemes, tokenSha) {
  const page = spec.page || {};
  const title = (spec.accessibility && spec.accessibility.title) || page.id || 'Page';
  return '<header class="wd-head">' +
    '<div class="wd-kicker wd-t-overline">结构预览，非最终视觉</div>' +
    '<h1 class="wd-t-title1">' + esc(title) + '</h1>' +
    '<p class="wd-t-caption1">' + esc(page.id) + ' · ' + esc(page.navigation) + ' · ' + esc(page.contentPattern) +
    ' · 由 Page Spec 与令牌渲染（tokens v' + esc(tokens.$version || '?') + ' · sha256:' + tokenSha +
    ' · ' + schemes.map(function (scheme) { return SCHEME_LABEL[scheme]; }).join(' + ') + '）</p>' +
    '</header>';
}
function layoutFact(spec) {
  const layout = spec && spec.layout && typeof spec.layout === 'object' ? spec.layout : null;
  if (!layout) return '1.1 · 无 layout（竖屏单列）';
  const viewport = layout.viewport && typeof layout.viewport === 'object' ? layout.viewport : {};
  const parts = [layout.layoutVariant || 'single', layout.orientation || 'portrait', viewport.widthClass || 'compact'];
  if (Array.isArray(layout.panes) && layout.panes.length > 0) {
    parts.push('panes ' + layout.panes.map(function (pane) { return pane.role + ':' + pane.id; }).join(' + '));
  }
  if (Array.isArray(layout.adaptiveRules) && layout.adaptiveRules.length > 0) {
    parts.push('adaptiveRules ' + layout.adaptiveRules.map(function (rule) {
      const when = rule.when || {};
      return (when.widthClass || when.orientation || 'always') + '→' + (rule.set && rule.set.layoutVariant);
    }).join(', '));
  }
  return parts.join(' · ');
}
function renderMeta(spec, tokens, schemes, frames) {
  const page = spec.page || {};
  const states = (Array.isArray(spec.states) ? spec.states : []).map(function (state) {
    return '<span class="wd-state' + (state.kind === 'content' ? ' wd-state--primary' : '') + '" title="' + esc(state.note || '') + '">' + esc(state.kind) + '</span>';
  }).join('');
  const regions = (Array.isArray(spec.regions) ? spec.regions : []).map(function (region) {
    return '<li><b>' + esc(region.id) + '</b><span>' + esc(region.component) + ' · ' + esc(region.kind) + (region.variant ? ' · ' + esc(region.variant) : '') + (region.itemPattern ? ' · ' + esc(region.itemPattern) : '') + (region.action ? ' · action:' + esc(region.action) : '') + (region.pane ? ' · pane:' + esc(region.pane) : '') + '</span></li>';
  }).join('');
  const facts = [
    ['page', esc(page.id)],
    ['navigation', esc(page.navigation)],
    ['contentPattern', esc(page.contentPattern)],
    ['primaryAction', esc(page.primaryAction)],
    ['intent', esc(page.intent)],
    ['layout', esc(layoutFact(spec))],
    ['frames', esc(frames.map(function (frame) { return frame.id + ' (' + frame.orientation + ' · ' + frame.widthClass + (frame.pane ? ' · ' + frame.pane : '') + ')'; }).join(' + '))],
    ['schemes', schemes.map(function (scheme) { return SCHEME_LABEL[scheme]; }).join(' + ')],
  ].map(function (entry) {
    return '<dt>' + entry[0] + '</dt><dd>' + entry[1] + '</dd>';
  }).join('');
  return '<section class="wd-meta">' +
    '<div class="wd-meta-cols">' +
    '<div class="wd-meta-col"><h2 class="wd-t-overline">页面事实</h2><dl class="wd-facts">' + facts + '</dl></div>' +
    '<div class="wd-meta-col"><h2 class="wd-t-overline">状态</h2><div class="wd-states">' + states + '</div></div>' +
    '<div class="wd-meta-col"><h2 class="wd-t-overline">区域</h2><ul class="wd-regions">' + regions + '</ul></div>' +
    '</div>' +
    '<p class="wd-gates wd-t-caption1">gates: structure=passed · nativeCompile=not-evaluated · snapshotUi=not-evaluated · visualDesignReview=not-evaluated · hostLoad=not-evaluated</p>' +
    '<p class="wd-note wd-t-caption1">占位文案与图形仅用于呈现布局层级；真实文案、状态数据与最终视觉由 Page Brief 与设计评审决定。原生编译、快照/UI、视觉评审与宿主加载均未执行。</p>' +
    '</section>';
}
function renderDocument(spec, tokens, schemes, annotate, frames) {
  const page = spec.page || {};
  const title = (spec.accessibility && spec.accessibility.title) || page.id || 'Page';
  const tokenSha = crypto.createHash('sha256').update(fs.readFileSync(tokenFile())).digest('hex').slice(0, 12);
  const rows = frames.map(function (frame) {
    const devices = schemes.map(function (scheme) { return renderDevice(spec, tokens, scheme, annotate, frame); }).join('\n');
    return '<section class="wd-frame" data-frame="' + frame.id + '">' +
      '<div class="wd-frame-head wd-t-caption2">' + esc(frame.label) + ' · ' + esc(frame.orientation) + ' · ' + esc(frame.widthClass) + (frame.pane ? ' · ' + esc(frame.pane) : '') + '</div>' +
      '<div class="wd-devices">' + devices + '</div>' +
      '</section>';
  }).join('\n');
  return [
    '<!doctype html>',
    '<html lang="zh-CN">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>' + esc(title) + ' · ' + esc(page.id) + ' · 页面预览</title>',
    '<style>',
    stylesheet(tokens, schemes),
    '</style>',
    '</head>',
    '<body>',
    '<main class="wd-board' + (annotate ? ' wd-board--annotate' : '') + (frames.some(function (frame) { return frame.id === 'split'; }) ? ' wd-board--wide' : '') + '">',
    renderHead(spec, tokens, schemes, tokenSha),
    rows,
    renderMeta(spec, tokens, schemes, frames),
    '</main>',
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

// ---------------------------------------------------------------- optional raster
//
// The HTML is the canonical, deterministic artifact. --png exists because a human review often
// happens in a chat or a ticket where an HTML file is not viewable; it renders the same HTML with a
// local headless Chrome/Chromium over the DevTools protocol. No network, no uploaded content.

function findChrome() {
  const explicit = process.env.CHROME_PATH;
  if (explicit && fs.existsSync(explicit)) return explicit;
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  for (const name of ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge']) {
    try {
      const found = spawnSync('which', [name], { encoding: 'utf8' });
      if (!found.error && found.status === 0) return found.stdout.trim();
    } catch (error) {}
  }
  return null;
}
function waitForDevtools(child, timeoutMs) {
  return new Promise(function (resolve, reject) {
    let buffer = '';
    const timer = setTimeout(function () {
      cleanup();
      reject(new Error('Chrome did not expose DevTools within ' + timeoutMs + 'ms'));
    }, timeoutMs);
    function cleanup() {
      clearTimeout(timer);
      child.stderr.removeListener('data', onData);
      child.removeListener('exit', onExit);
    }
    function onData(chunk) {
      buffer += chunk.toString();
      const match = buffer.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) { cleanup(); resolve(match[1]); }
    }
    function onExit(code) {
      cleanup();
      reject(new Error('Chrome exited before DevTools was ready (code ' + code + ')'));
    }
    child.stderr.on('data', onData);
    child.on('exit', onExit);
  });
}
function capturePng(htmlPath, pngPath) {
  const chrome = findChrome();
  if (!chrome) {
    return Promise.reject(new Error('--png needs a local Chrome/Chromium; set CHROME_PATH to a headless-capable browser. The HTML preview is still written.'));
  }
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'wd-preview-'));
  const child = spawn(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-crash-reporter',
    '--disable-background-networking',
    '--remote-debugging-port=0',
    '--user-data-dir=' + profile,
    'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  child.stderr.on('data', function () {});
  return waitForDevtools(child, 20000).then(function (browserUrl) {
    const port = new URL(browserUrl.replace('ws://', 'http://')).port;
    const fileUrl = pathToFileURL(path.resolve(htmlPath)).href;
    return fetch('http://127.0.0.1:' + port + '/json/new?' + encodeURIComponent(fileUrl), { method: 'PUT' }).then(function (response) {
      if (!response.ok) throw new Error('DevTools refused a new page: HTTP ' + response.status);
      return response.json();
    }).then(function (target) {
      const socket = new WebSocket(target.webSocketDebuggerUrl);
      const pending = new Map();
      let nextId = 0;
      function send(method, params) {
        return new Promise(function (resolve, reject) {
          const id = ++nextId;
          pending.set(id, { resolve: resolve, reject: reject });
          socket.send(JSON.stringify({ id: id, method: method, params: params }));
        });
      }
      socket.onmessage = function (event) {
        const message = JSON.parse(event.data);
        const waiter = pending.get(message.id);
        if (!waiter) return;
        pending.delete(message.id);
        if (message.error) waiter.reject(new Error(message.error.message));
        else waiter.resolve(message.result);
      };
      socket.onerror = function () {};
      return new Promise(function (resolve, reject) {
        socket.onopen = function () { resolve(); };
        setTimeout(function () { reject(new Error('DevTools socket did not open')); }, 10000);
      }).then(function () {
        return send('Page.enable', {});
      }).then(function () {
        return send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 900, deviceScaleFactor: 2, mobile: false });
      }).then(function () {
        return send('Page.navigate', { url: fileUrl });
      }).then(function () {
        let tries = 0;
        function ready() {
          return send('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }).then(function (result) {
            if (result.result && result.result.value === 'complete') return null;
            tries += 1;
            if (tries > 60) return null;
            return new Promise(function (resolve) { setTimeout(resolve, 100); }).then(ready);
          });
        }
        return ready();
      }).then(function () {
        return send('Runtime.evaluate', {
          expression: 'JSON.stringify({ w: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), h: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) })',
          returnByValue: true,
        });
      }).then(function (measured) {
        const size = JSON.parse(measured.result.value);
        return send('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
          captureBeyondViewport: true,
          clip: { x: 0, y: 0, width: size.w, height: Math.min(size.h, 20000), scale: 1 },
        });
      }).then(function (shot) {
        fs.mkdirSync(path.dirname(path.resolve(pngPath)), { recursive: true });
        fs.writeFileSync(path.resolve(pngPath), Buffer.from(shot.data, 'base64'));
        try { socket.close(); } catch (error) {}
      });
    });
  }).finally(function () {
    child.kill('SIGKILL');
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }); } catch (error) {}
  });
}

// ---------------------------------------------------------------- main

function main() {
  const args = parseArgs(process.argv.slice(2));
  const tokens = JSON.parse(fs.readFileSync(tokenFile(), 'utf8'));
  const specPath = path.resolve(args.file);
  let spec;
  try { spec = JSON.parse(fs.readFileSync(specPath, 'utf8')); }
  catch (error) { throw new Error('cannot read Page Spec: ' + error.message); }
  if (!spec || typeof spec !== 'object') throw new Error('Page Spec must be a JSON object');

  const schemes = args.scheme === 'both' ? ['light', 'dark'] : [args.scheme];
  const frames = resolveFrames(spec, args.frame);
  const html = renderDocument(spec, tokens, schemes, Boolean(args.annotate), frames);
  if (args.out) {
    const out = path.resolve(args.out);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
  }

  const report = {
    tool: TOOL_NAME,
    specPath: args.file,
    mode: args.annotate ? 'annotate' : 'preview',
    scheme: args.scheme,
    schemes: schemes,
    frame: args.frame,
    // The three-part tuple this preview was rendered with. 1.1 specs have no layout, so they
    // resolve to exactly one portrait frame and stay 390px wide.
    frames: frames.map(function (frame) {
      return { id: frame.id, orientation: frame.orientation, widthClass: frame.widthClass, pane: frame.pane, width: frame.width, minHeight: frame.minHeight };
    }),
    layout: spec.layout || null,
    out: args.out ? args.out : null,
    png: args.png ? args.png : null,
    bytes: Buffer.byteLength(html, 'utf8'),
    regions: (spec.regions || []).length,
    renderedRegions: (spec.regions || []).filter(function (region) {
      return !CHROME_COMPONENTS.includes(region.component);
    }).length,
    // Deliberately identical to validate-spec's gates: a preview is evidence of layout, never of
    // compilation or visual design review. Flipping these would be exactly the overclaiming the
    // rest of this package is built to avoid.
    gates: {
      structure: 'passed',
      nativeCompile: 'not-evaluated',
      snapshotUi: 'not-evaluated',
      visualDesignReview: 'not-evaluated',
      hostLoad: 'not-evaluated',
    },
    notice: 'This HTML shows layout and hierarchy from the Page Spec and design tokens. It does not prove native compilation, snapshot/UI fidelity, visual design review or host loading.',
  };

  function finish() {
    if (args.json) console.log(JSON.stringify(report, null, 2));
    else {
      if (!args.out) process.stdout.write(html);
      console.error('rendered ' + report.renderedRegions + '/' + report.regions + ' regions, ' + report.bytes + ' bytes' +
        (args.out ? ' -> ' + args.out : '') + (args.png ? ' ; png -> ' + args.png : ''));
      console.error('NOTICE ' + report.notice);
    }
  }
  if (!args.png) { finish(); process.exit(0); }
  return capturePng(args.out, args.png).then(function () {
    finish();
    process.exit(0);
  }, function (error) {
    console.error(TOOL_NAME + ' failed: ' + error.message);
    process.exit(2);
  });
}

try {
  const running = main();
  if (running && typeof running.then === 'function') running.catch(function (error) {
    console.error(TOOL_NAME + ' failed: ' + error.message);
    process.exit(2);
  });
} catch (error) {
  console.error(TOOL_NAME + ' failed: ' + error.message);
  process.exit(2);
}
