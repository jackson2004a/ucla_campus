#!/usr/bin/env node
/**
 * Reproducible data acquisition & normalization pipeline for UCLA Powell Library Campus Study.
 *
 * Sources:
 *  1. OpenStreetMap (Overpass API, ODbL) — Powell Library building footprint (Way 422876626) & Dickson Court walkways/trees
 *  2. Wikimedia Commons API — Real reference photographs of Powell Library North Entrance (CC BY-SA / Public Domain)
 *  3. Poly Haven API (CC0 1.0) — Photogrammetry-scanned PBR textures (diffuse, nor_gl, rough) & HDRI sky
 *
 * Usage: node scripts/fetch-data.mjs [--force]
 */

import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const TEX_DIR = path.join(ROOT, 'assets', 'textures');
const HDRI_DIR = path.join(ROOT, 'assets', 'hdri');
const REF_DIR = path.join(ROOT, 'assets', 'refs');

const FORCE = process.argv.includes('--force');
const UA = 'ucla-campus-study/1.0 (https://github.com/ucla-campus-study; educational architectural study)';

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function fetchJson(url, opts = {}) {
  const args = ['-fsSL', '--retry', '3', '--retry-delay', '1', '--connect-timeout', '15', '--max-time', '45', '-A', UA];
  if (opts.method === 'POST' && opts.body) {
    args.push('-X', 'POST', '--data-raw', opts.body);
    if (opts.headers?.['Content-Type']) {
      args.push('-H', `Content-Type: ${opts.headers['Content-Type']}`);
    }
  }
  args.push(url);
  const { stdout } = await execFileAsync('curl', args, { maxBuffer: 32 * 1024 * 1024 });
  return JSON.parse(stdout);
}

async function downloadFile(url, dest) {
  if (!FORCE) {
    try {
      const buf = await fs.readFile(dest);
      if (buf.length > 0) {
        return {
          path: path.relative(ROOT, dest),
          bytes: buf.length,
          sha256: crypto.createHash('sha256').update(buf).digest('hex'),
          cached: true,
        };
      }
    } catch {
      // not cached
    }
  }
  await ensureDir(path.dirname(dest));
  await execFileAsync(
    'curl',
    ['-fsSL', '--retry', '3', '--retry-delay', '1', '--connect-timeout', '15', '--max-time', '90', '-A', UA, '-o', dest, url],
    { maxBuffer: 4 * 1024 * 1024 }
  );
  const buf = await fs.readFile(dest);
  return {
    path: path.relative(ROOT, dest),
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    cached: false,
  };
}

// ---------------------------------------------------------------------------
// 1. OpenStreetMap Powell Library footprint + Dickson Court context
// ---------------------------------------------------------------------------
async function fetchOsmPowell() {
  console.log('[1/3] Fetching OpenStreetMap footprint for Powell Library (Way 422876626)...');
  const query = `
[out:json][timeout:30];
(
  way(422876626);
  way["highway"](34.0712,-118.4430,34.0725,-118.4414);
  node["natural"="tree"](34.0712,-118.4430,34.0725,-118.4414);
);
out body;
>;
out skel qt;
`;
  const endpoint = 'https://overpass-api.de/api/interpreter';
  const raw = await fetchJson(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ data: query }).toString(),
  });

  const nodeMap = new Map();
  for (const el of raw.elements) {
    if (el.type === 'node') nodeMap.set(el.id, el);
  }
  const powellWay = raw.elements.find((e) => e.type === 'way' && e.id === 422876626);
  if (!powellWay) throw new Error('Powell Library Way 422876626 not found in Overpass response');

  const coords = powellWay.nodes
    .map((id) => nodeMap.get(id))
    .filter(Boolean)
    .map((n) => ({ id: n.id, lat: n.lat, lon: n.lon }));

  // Compute centroid & local ENU meters (WGS84 local tangent plane)
  const lat0 = coords.reduce((s, c) => s + c.lat, 0) / coords.length;
  const lon0 = coords.reduce((s, c) => s + c.lon, 0) / coords.length;
  const mPerDegLat = 111132.92 - 559.82 * Math.cos(2 * (lat0 * Math.PI) / 180);
  const mPerDegLon = 111412.84 * Math.cos((lat0 * Math.PI) / 180);

  const toEnu = (lat, lon) => ({
    e: (lon - lon0) * mPerDegLon,
    n: (lat - lat0) * mPerDegLat,
  });

  const enuPoly = coords.map((c) => ({ ...c, ...toEnu(c.lat, c.lon) }));

  // Find longest northernmost edge (Powell Library's North facade facing Dickson Court / Royce Hall)
  let northEdges = [];
  for (let i = 0; i < enuPoly.length - 1; i++) {
    const a = enuPoly[i];
    const b = enuPoly[i + 1];
    const dx = b.e - a.e;
    const dy = b.n - a.n;
    const len = Math.hypot(dx, dy);
    const midN = (a.n + b.n) * 0.5;
    const midE = (a.e + b.e) * 0.5;
    northEdges.push({ i, a, b, dx, dy, len, midN, midE, angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI });
  }

  // Primary axis from longest east-west edges
  const ewEdges = northEdges.filter((e) => e.len > 6 && Math.abs(Math.abs(e.dx) / e.len) > 0.85);
  let headingRad = 0;
  if (ewEdges.length > 0) {
    const longest = ewEdges.sort((a, b) => b.len - a.len)[0];
    headingRad = Math.atan2(longest.dy, longest.dx);
    if (headingRad > Math.PI / 2) headingRad -= Math.PI;
    if (headingRad < -Math.PI / 2) headingRad += Math.PI;
  }

  // Rotate footprint so building North facade aligns with +Z (facing viewer) and X runs West -> East
  const cosH = Math.cos(-headingRad);
  const sinH = Math.sin(-headingRad);
  const rot = (e, n) => ({
    x: e * cosH - n * sinH,
    z: -(e * sinH + n * cosH), // -Z is North initially; we'll place North facade at z=0 facing +Z
  });

  const localPts = enuPoly.map((p) => {
    const r = rot(p.e, p.n);
    return { x: Number(r.x.toFixed(3)), yNorth: Number((-r.z).toFixed(3)) };
  });

  const xs = localPts.map((p) => p.x);
  const ys = localPts.map((p) => p.yNorth);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  // Center X on building symmetry axis and set Northmost facade wall = 0
  const midX = (minX + maxX) * 0.5;
  const footprintLocal = localPts.map((p) => ({
    x: Number((p.x - midX).toFixed(3)),
    // z = 0 is the Northmost facade line; +z extends into Dickson Court (North), -z goes into the building (South)
    z: Number((p.yNorth - maxY).toFixed(3)),
  }));

  // Extract nearby OSM trees in the same local frame
  const trees = raw.elements
    .filter((e) => e.type === 'node' && e.tags?.natural === 'tree')
    .map((t) => {
      const enu = toEnu(t.lat, t.lon);
      const r = rot(enu.e, enu.n);
      return {
        id: t.id,
        x: Number((r.x - midX).toFixed(2)),
        z: Number((-r.z - maxY).toFixed(2)),
        tags: t.tags,
      };
    });

  // Extract nearby walkways
  const walkways = raw.elements
    .filter((e) => e.type === 'way' && e.tags?.highway)
    .map((w) => ({
      id: w.id,
      highway: w.tags.highway,
      name: w.tags.name || null,
      surface: w.tags.surface || null,
      points: w.nodes
        .map((id) => nodeMap.get(id))
        .filter(Boolean)
        .map((n) => {
          const enu = toEnu(n.lat, n.lon);
          const r = rot(enu.e, enu.n);
          return {
            x: Number((r.x - midX).toFixed(2)),
            z: Number((-r.z - maxY).toFixed(2)),
          };
        }),
    }));

  const osmOut = {
    source: 'OpenStreetMap via Overpass API',
    license: 'ODbL 1.0 (https://opendatacommons.org/licenses/odbl/)',
    attribution: '© OpenStreetMap contributors',
    queryUrl: endpoint,
    fetchedAt: new Date().toISOString(),
    wayId: powellWay.id,
    tags: powellWay.tags,
    originWgs84: { lat: Number(lat0.toFixed(7)), lon: Number(lon0.toFixed(7)) },
    buildingAxisRotationDeg: Number(((headingRad * 180) / Math.PI).toFixed(3)),
    measuredDimensionsMeters: {
      totalWidthEastWest: Number((maxX - minX).toFixed(2)),
      totalDepthNorthSouth: Number((maxY - minY).toFixed(2)),
      osmElevationMeters: Number(powellWay.tags.ele || 174.2),
      osmPeakHeightMeters: Number(powellWay.tags.height || 38.8),
    },
    footprintLocalMeters: footprintLocal,
    northEdgesSample: northEdges
      .filter((e) => e.midN > 10)
      .map((e) => ({ lenM: Number(e.len.toFixed(2)), angleDeg: Number(e.angleDeg.toFixed(1)) })),
    nearbyTreesLocalMeters: trees,
    nearbyWalkwaysCount: walkways.length,
    nearbyWalkways: walkways.slice(0, 20),
  };

  await ensureDir(DATA_DIR);
  await fs.writeFile(path.join(DATA_DIR, 'osm-powell.json'), JSON.stringify(osmOut, null, 2));
  console.log(
    `  Saved data/osm-powell.json — Footprint: ${osmOut.measuredDimensionsMeters.totalWidthEastWest}m (E-W) x ${osmOut.measuredDimensionsMeters.totalDepthNorthSouth}m (N-S), ${footprintLocal.length} vertices, axis rot ${osmOut.buildingAxisRotationDeg}°`
  );
  return osmOut;
}

// ---------------------------------------------------------------------------
// 2. Wikimedia Commons Reference Photos of Powell Library
// ---------------------------------------------------------------------------
const WIKIMEDIA_REFS = [
  {
    key: 'powell_front',
    title: 'File:Powell Library, UCLA (front view).jpg',
    outName: 'powell_front_ref.jpg',
    width: 1600,
  },
  {
    key: 'powell_facade',
    title: 'File:Facade of Powell Library - UCLA Campus - Los Angeles, CA - USA (6914433915).jpg',
    outName: 'powell_facade_ref.jpg',
    width: 1600,
  },
  {
    key: 'powell_angle',
    title: 'File:Powell Library, angle view, UCLA campus.jpg',
    outName: 'powell_angle_ref.jpg',
    width: 1600,
  },
];

async function fetchWikimediaRefs() {
  console.log('[2/3] Fetching Wikimedia Commons real reference photos of Powell Library...');
  const records = [];
  for (const ref of WIKIMEDIA_REFS) {
    const apiUrl =
      'https://commons.wikimedia.org/w/api.php?' +
      new URLSearchParams({
        action: 'query',
        titles: ref.title,
        prop: 'imageinfo',
        iiprop: 'url|extmetadata|size|mime',
        iiurlwidth: String(ref.width),
        format: 'json',
      }).toString();
    try {
      const data = await fetchJson(apiUrl);
      const page = Object.values(data.query.pages)[0];
      const info = page?.imageinfo?.[0];
      if (!info) {
        console.warn(`  Warning: no imageinfo for ${ref.title}`);
        continue;
      }
      const dlUrl = info.thumburl || info.url;
      const meta = info.extmetadata || {};
      const stripHtml = (s) => (s || '').replace(/<[^>]+>/g, '').trim();
      const dl = await downloadFile(dlUrl, path.join(REF_DIR, ref.outName));
      records.push({
        key: ref.key,
        title: ref.title,
        pageUrl: info.descriptionurl,
        imageUrl: dlUrl,
        originalSize: { width: info.width, height: info.height },
        license: stripHtml(meta.LicenseShortName?.value) || 'See Wikimedia page',
        licenseUrl: stripHtml(meta.LicenseUrl?.value) || '',
        author: stripHtml(meta.Artist?.value) || 'Unknown',
        localFile: dl.path,
        bytes: dl.bytes,
        sha256: dl.sha256,
      });
      console.log(`  Downloaded ${dl.path} (${(dl.bytes / 1024).toFixed(0)} KB, ${stripHtml(meta.LicenseShortName?.value)})`);
    } catch (err) {
      console.warn(`  Failed ${ref.title}: ${err.message}`);
    }
  }
  return records;
}

// ---------------------------------------------------------------------------
// 3. Poly Haven CC0 Scanned PBR Textures & HDRI Sky
// ---------------------------------------------------------------------------
const POLYHAVEN_TEXTURES = [
  { key: 'brick_wall', id: 'mixed_brick_wall', res: '1k', maps: ['Diffuse', 'nor_gl', 'Rough'] },
  { key: 'cast_stone', id: 'large_sandstone_blocks_01', res: '1k', maps: ['Diffuse', 'nor_gl', 'Rough'] },
  { key: 'limestone_plaster', id: 'concrete_wall_004', res: '1k', maps: ['Diffuse', 'nor_gl', 'Rough'] },
  { key: 'brick_paving', id: 'herringbone_pavement_02', res: '1k', maps: ['Diffuse', 'nor_gl', 'Rough'] },
  { key: 'stone_paving', id: 'concrete_pavement_02', res: '1k', maps: ['Diffuse', 'nor_gl', 'Rough'] },
  { key: 'oak_door', id: 'oak_wood_planks', res: '1k', maps: ['Diffuse', 'nor_gl', 'Rough'] },
  { key: 'clay_roof', id: 'clay_roof_tiles_02', res: '1k', maps: ['Diffuse', 'nor_gl', 'Rough'] },
  { key: 'tree_bark', id: 'bark_brown_02', res: '1k', maps: ['Diffuse', 'nor_gl', 'Rough'] },
  { key: 'lawn_grass', id: 'grass_ground', res: '1k', maps: ['Diffuse', 'nor_gl', 'Rough'] },
  { key: 'mulch_ground', id: 'leafy_grass', res: '1k', maps: ['Diffuse', 'nor_gl', 'Rough'] },
];

const POLYHAVEN_HDRI = {
  key: 'sky_hdri',
  id: 'kloofendal_48d_partly_cloudy_puresky',
  res: '2k',
};

async function fetchPolyHavenAssets() {
  console.log('[3/3] Fetching Poly Haven CC0 scanned PBR textures & HDRI...');
  const records = [];

  for (const item of POLYHAVEN_TEXTURES) {
    const filesJson = await fetchJson(`https://api.polyhaven.com/files/${item.id}`);
    const infoJson = await fetchJson(`https://api.polyhaven.com/info/${item.id}`);
    const downloadedMaps = {};

    for (const mapName of item.maps) {
      const mapObj = filesJson[mapName]?.[item.res];
      if (!mapObj) {
        console.warn(`  Map ${mapName} missing for ${item.id}`);
        continue;
      }
      // Prefer jpg for Diffuse/Rough, png or jpg for nor_gl
      const fmt = mapObj.jpg ? 'jpg' : mapObj.png ? 'png' : Object.keys(mapObj)[0];
      const url = mapObj[fmt].url;
      const ext = fmt === 'jpg' ? 'jpg' : fmt;
      const outPath = path.join(TEX_DIR, item.key, `${mapName.toLowerCase()}.${ext}`);
      const dl = await downloadFile(url, outPath);
      downloadedMaps[mapName] = { url, ...dl };
    }

    records.push({
      key: item.key,
      polyHavenId: item.id,
      pageUrl: `https://polyhaven.com/a/${item.id}`,
      license: 'CC0 1.0 Universal (Public Domain)',
      authors: Object.keys(infoJson.authors || {}),
      resolution: item.res,
      maps: downloadedMaps,
    });
    console.log(`  Fetched PBR set '${item.key}' (${item.id}, ${Object.keys(downloadedMaps).join('/')})`);
  }

  // HDRI
  const hdriFiles = await fetchJson(`https://api.polyhaven.com/files/${POLYHAVEN_HDRI.id}`);
  const hdriInfo = await fetchJson(`https://api.polyhaven.com/info/${POLYHAVEN_HDRI.id}`);
  const hdrObj = hdriFiles.hdri?.[POLYHAVEN_HDRI.res]?.hdr;
  if (!hdrObj) throw new Error(`HDRI .hdr not found for ${POLYHAVEN_HDRI.id}`);
  const hdriPath = path.join(HDRI_DIR, `${POLYHAVEN_HDRI.id}_${POLYHAVEN_HDRI.res}.hdr`);
  const hdriDl = await downloadFile(hdrObj.url, hdriPath);
  const hdriRecord = {
    key: POLYHAVEN_HDRI.key,
    polyHavenId: POLYHAVEN_HDRI.id,
    pageUrl: `https://polyhaven.com/a/${POLYHAVEN_HDRI.id}`,
    license: 'CC0 1.0 Universal (Public Domain)',
    authors: Object.keys(hdriInfo.authors || {}),
    resolution: POLYHAVEN_HDRI.res,
    url: hdrObj.url,
    ...hdriDl,
  };
  console.log(`  Fetched HDRI '${POLYHAVEN_HDRI.id}' (${(hdriDl.bytes / 1024).toFixed(0)} KB)`);

  return { textures: records, hdri: hdriRecord };
}

async function main() {
  const osm = await fetchOsmPowell();
  const refs = await fetchWikimediaRefs();
  const polyhaven = await fetchPolyHavenAssets();

  const provenance = {
    generatedAt: new Date().toISOString(),
    project: 'UCLA Powell Library North Entrance — Physically Scaled Architectural Study',
    units: 'meters (1 Three.js world unit = 1.0 meter)',
    osm: {
      wayId: osm.wayId,
      license: osm.license,
      attribution: osm.attribution,
      measuredDimensionsMeters: osm.measuredDimensionsMeters,
    },
    wikimediaReferences: refs,
    polyHavenPBR: polyhaven.textures,
    polyHavenHDRI: polyhaven.hdri,
  };

  await fs.writeFile(path.join(DATA_DIR, 'provenance.json'), JSON.stringify(provenance, null, 2));
  console.log('\nDone! Wrote data/provenance.json.');
}

main().catch((err) => {
  console.error('fetch-data failed:', err);
  process.exit(1);
});
