#!/usr/bin/env node
/**
 * Экспорт PNG из Figma под узлом node-id: целевая высота @1x = BASE_HEIGHT (по умолчанию 512),
 * @2x и @3x — 2× и 3× от этой высоты (через scale относительно bounding box).
 *
 * Требуется токен: https://www.figma.com/developers/api#access-tokens
 *   export FIGMA_ACCESS_TOKEN=...
 *
 * Запуск из корня репозитория:
 *   node scripts/export-figma-assets-512h.mjs
 *   node scripts/export-figma-assets-512h.mjs --out assets/images --skip-name-regex '^multiplier-'
 *
 * Ограничение API Figma: scale не больше 4. Если 512/h > 4, используется scale=4 (в лог — предупреждение).
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const DEFAULT_FILE_KEY = '9ba7OG6frrqlmOWnJw0JZK';
const DEFAULT_ROOT_NODE = '9:2415';
const MAX_FIGMA_SCALE = 4;
const FIGMA_API = 'https://api.figma.com/v1';

function parseArgs(argv) {
  const out = {
    fileKey: DEFAULT_FILE_KEY,
    rootNode: DEFAULT_ROOT_NODE,
    outDir: path.join(REPO_ROOT, 'assets', 'images'),
    baseHeight: 512,
    skipNameRegex: null,
    directChildrenOnly: false,
    minBox: 8,
    sleepMs: 120,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--file-key' && argv[i + 1]) out.fileKey = argv[++i];
    else if (a === '--root-node' && argv[i + 1]) out.rootNode = argv[++i].replace(/-/g, ':');
    else if (a === '--out' && argv[i + 1]) out.outDir = path.resolve(REPO_ROOT, argv[++i]);
    else if (a === '--base-height' && argv[i + 1]) out.baseHeight = Number(argv[++i]);
    else if (a === '--skip-name-regex' && argv[i + 1]) out.skipNameRegex = new RegExp(argv[++i]);
    else if (a === '--direct-children-only') out.directChildrenOnly = true;
    else if (a === '--min-box' && argv[i + 1]) out.minBox = Number(argv[++i]);
    else if (a === '--sleep-ms' && argv[i + 1]) out.sleepMs = Number(argv[++i]);
    else if (a === '--help' || a === '-h') {
      console.log(`Usage: node scripts/export-figma-assets-512h.mjs [options]
  --file-key KEY          Figma file key (default Cheesy Road file)
  --root-node ID          e.g. 9:2415 or 9-2415
  --out DIR               output directory relative to repo root
  --base-height N         @1x target height in px (default 512)
  --skip-name-regex RE    skip layers whose name matches (e.g. ^multiplier-)
  --direct-children-only  only export immediate children of root (no recurse)
  --min-box N             skip nodes smaller than N×N logical px
  --sleep-ms N            pause between image API calls
Env: FIGMA_ACCESS_TOKEN (required)`);
      process.exit(0);
    }
  }
  return out;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function sanitizeBaseName(name) {
  const base = name
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || 'asset';
}

async function figmaFetch(token, pathname) {
  const url = `${FIGMA_API}${pathname}`;
  const res = await fetch(url, { headers: { 'X-Figma-Token': token } });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Figma ${pathname}: ${res.status} ${text.slice(0, 500)}`);
  }
  return JSON.parse(text);
}

function collectNodes(rootDoc, opts) {
  const list = [];
  const skipRe = opts.skipNameRegex;
  const types = new Set(['FRAME', 'COMPONENT', 'INSTANCE', 'GROUP', 'RECTANGLE', 'ELLIPSE', 'BOOLEAN_OPERATION']);

  function maybePush(node) {
    if (!node || node.visible === false) return;
    if (node.name && (node.name.startsWith('_') || node.name.startsWith('.'))) return;
    const box = node.absoluteBoundingBox;
    const w = box?.width;
    const h = box?.height;
    const hasBox = typeof w === 'number' && typeof h === 'number' && w >= opts.minBox && h >= opts.minBox;
    const isRoot = node.id === opts.rootNodeId;
    const exportable = !isRoot && hasBox && types.has(node.type);
    if (!exportable) return;
    if (skipRe && skipRe.test(node.name)) return;
    list.push({ id: node.id, name: node.name, height: h, width: w });
  }

  function visitDeep(node) {
    maybePush(node);
    if (!node.children?.length) return;
    for (const c of node.children) visitDeep(c);
  }

  if (opts.directChildrenOnly && rootDoc.children?.length) {
    for (const c of rootDoc.children) maybePush(c);
  } else {
    visitDeep(rootDoc);
  }

  return list;
}

function scaleForTargetHeight(nodeHeightPx, targetHeightPx) {
  if (!nodeHeightPx || nodeHeightPx <= 0) return 1;
  const raw = targetHeightPx / nodeHeightPx;
  return Math.min(MAX_FIGMA_SCALE, Math.max(0.01, raw));
}

async function getImageUrls(token, fileKey, nodeId, scale) {
  const q = new URLSearchParams({
    ids: nodeId,
    format: 'png',
    scale: String(scale),
  });
  const data = await figmaFetch(token, `/images/${fileKey}?${q}`);
  const url = data.images[nodeId];
  const err = data.err;
  if (err && !url) throw new Error(String(err));
  return url;
}

async function downloadToFile(url, destPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download ${destPath}: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await fs.writeFile(destPath, buf);
}

async function main() {
  const opts = parseArgs(process.argv);
  opts.rootNodeId = opts.rootNode;
  const token = process.env.FIGMA_ACCESS_TOKEN;
  if (!token) {
    console.error('Задайте FIGMA_ACCESS_TOKEN (Personal access token в Figma → Settings).');
    process.exit(1);
  }

  const nodesPath = `/files/${opts.fileKey}/nodes?ids=${encodeURIComponent(opts.rootNode)}`;
  const fileJson = await figmaFetch(token, nodesPath);
  const entry = fileJson.nodes[opts.rootNode];
  if (!entry?.document) {
    throw new Error(`Узел ${opts.rootNode} не найден или нет доступа к файлу.`);
  }

  const targets = collectNodes(entry.document, opts);
  if (targets.length === 0) {
    console.error('Нет подходящих слоёв для экспорта (проверьте --direct-children-only / --min-box).');
    process.exit(1);
  }

  console.log(`Найдено слоёв: ${targets.length} → ${opts.outDir}`);

  const usedNames = new Map();
  for (const t of targets) {
    let base = sanitizeBaseName(t.name);
    const n = (usedNames.get(base) || 0) + 1;
    usedNames.set(base, n);
    if (n > 1) base = `${base}__${t.id.replace(/[:;]/g, '-')}`;

    const h = t.height;
    if (opts.baseHeight / h > MAX_FIGMA_SCALE + 0.001) {
      console.warn(
        `[${t.name}] @1x ${opts.baseHeight}px требует scale>${MAX_FIGMA_SCALE} (h=${h.toFixed(1)}). API ограничено scale≤${MAX_FIGMA_SCALE}; фактическая высота @1x ~${(h * MAX_FIGMA_SCALE).toFixed(0)}px.`,
      );
    }
    const s1 = scaleForTargetHeight(h, opts.baseHeight);
    const s2 = scaleForTargetHeight(h, opts.baseHeight * 2);
    const s3 = scaleForTargetHeight(h, opts.baseHeight * 3);

    for (const [suffix, scale, targetH] of [
      ['', s1, opts.baseHeight],
      ['@2x', s2, opts.baseHeight * 2],
      ['@3x', s3, opts.baseHeight * 3],
    ]) {
      const effectiveH = h * scale;
      const fname = `${base}${suffix ? suffix : ''}.png`;
      const dest = path.join(opts.outDir, fname);
      const url = await getImageUrls(token, opts.fileKey, t.id, scale);
      if (!url) {
        console.warn(`Пропуск (нет URL): ${t.id} ${fname}`);
        continue;
      }
      await downloadToFile(url, dest);
      console.log(`OK ${fname}  (scale=${scale.toFixed(3)}, ~h=${effectiveH.toFixed(0)} / target ${targetH})`);
      await sleep(opts.sleepMs);
    }
  }

  console.log('Готово.');
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
