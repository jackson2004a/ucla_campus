#!/usr/bin/env node
/**
 * Reproducible Poly Haven CC0 3D Botanical Asset Fetcher & Optimizer (v4)
 *
 * Fetches license-clear CC0 3D trees, shrubs, and ground-cover grass models
 * from Poly Haven's public API, optimizes geometry with MeshoptSimplifier
 * (gltf-transform + meshoptimizer) and quantization, and emits compact
 * browser-ready .glb files into campus-study/assets/models/.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, quantize, simplify, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MODELS_OUT = path.join(ROOT, 'assets', 'models');
const CACHE_DIR = '/tmp/powell-campus-study-raw-models';
const PROV_OUT = path.join(ROOT, 'data', 'models-provenance.json');

fs.mkdirSync(MODELS_OUT, { recursive: true });
fs.mkdirSync(CACHE_DIR, { recursive: true });

const MODEL_SPECS = [
  {
    id: 'island_tree_01',
    role: 'Mature spreading broadleaf campus tree (hero & flanking treeline)',
    simplifyRatio: 0.025,
    simplifyError: 0.04,
  },
  {
    id: 'island_tree_02',
    role: 'Second distinct broadleaf campus tree silhouette (asymmetry & canopy variety)',
    simplifyRatio: 0.03,
    simplifyError: 0.04,
  },
  {
    id: 'shrub_03',
    role: 'Mediterranean planting-bed shrub (replaces boxy hedge cards)',
    simplifyRatio: 0.25,
    simplifyError: 0.02,
  },
  {
    id: 'grass_medium_02',
    role: '3D campus grass tufts for curb edges, lawn borders & tree-well soil transitions',
    simplifyRatio: 0.22,
    simplifyError: 0.02,
  },
];

function curlJson(url) {
  const out = execFileSync('curl', ['-fsSL', url], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  return JSON.parse(out);
}

function curlDownload(url, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return;
  execFileSync('curl', ['-fsSL', url, '-o', dest]);
}

function countTriangles(doc) {
  let tris = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const idx = prim.getIndices();
      if (idx) tris += idx.getCount() / 3;
      else {
        const pos = prim.getAttribute('POSITION');
        if (pos) tris += pos.getCount() / 3;
      }
    }
  }
  return Math.round(tris);
}

async function processModel(io, spec) {
  const { id, role, simplifyRatio, simplifyError } = spec;
  console.log(`\n[${id}] Querying Poly Haven API...`);
  const apiUrl = `https://api.polyhaven.com/files/${id}`;
  const filesJson = curlJson(apiUrl);
  const gltfEntry = filesJson?.gltf?.['1k']?.gltf;
  if (!gltfEntry?.url) {
    throw new Error(`No 1k glTF entry found for ${id}`);
  }

  const rawDir = path.join(CACHE_DIR, id);
  const gltfPath = path.join(rawDir, `${id}_1k.gltf`);
  curlDownload(gltfEntry.url, gltfPath);

  let rawBytes = gltfEntry.size || 0;
  for (const [rel, meta] of Object.entries(gltfEntry.include || {})) {
    rawBytes += meta.size || 0;
    curlDownload(meta.url, path.join(rawDir, rel));
  }

  console.log(`[${id}] Downloaded raw 1k glTF (${(rawBytes / 1024 / 1024).toFixed(2)} MB). Optimizing...`);
  const doc = await io.read(gltfPath);
  const origTris = countTriangles(doc);

  await doc.transform(
    dedup(),
    weld({ tolerance: 0.0005 }),
    simplify({
      simplifier: MeshoptSimplifier,
      ratio: simplifyRatio,
      error: simplifyError,
      lockBorder: false,
    }),
    quantize(),
    prune()
  );

  const optTris = countTriangles(doc);
  const outGlb = path.join(MODELS_OUT, `${id}.glb`);
  await io.write(outGlb, doc);
  const optBytes = fs.statSync(outGlb).size;

  console.log(
    `[${id}] Done: ${origTris.toLocaleString()} -> ${optTris.toLocaleString()} tris | ${(rawBytes / 1024 / 1024).toFixed(2)} MB -> ${(optBytes / 1024 / 1024).toFixed(2)} MB`
  );

  return {
    id,
    role,
    sourceUrl: `https://polyhaven.com/a/${id}`,
    apiUrl,
    license: 'CC0 1.0 Universal (Public Domain)',
    outputFile: `assets/models/${id}.glb`,
    rawBytes,
    optimizedBytes: optBytes,
    originalTriangles: origTris,
    optimizedTriangles: optTris,
    simplifyRatio,
  };
}

async function main() {
  await MeshoptSimplifier.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const records = [];
  for (const spec of MODEL_SPECS) {
    records.push(await processModel(io, spec));
  }

  const totalRaw = records.reduce((s, r) => s + r.rawBytes, 0);
  const totalOpt = records.reduce((s, r) => s + r.optimizedBytes, 0);
  const summary = {
    generatedAt: new Date().toISOString(),
    totalRawMB: Number((totalRaw / 1024 / 1024).toFixed(2)),
    totalOptimizedMB: Number((totalOpt / 1024 / 1024).toFixed(2)),
    models: records,
  };
  fs.writeFileSync(PROV_OUT, JSON.stringify(summary, null, 2));
  console.log(`\nAll models ready! Total: ${summary.totalRawMB} MB raw -> ${summary.totalOptimizedMB} MB optimized GLB.`);
  console.log(`Provenance written to ${PROV_OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
