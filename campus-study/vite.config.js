import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function copyRuntimeAssetsPlugin() {
  return {
    name: 'copy-campus-runtime-assets',
    apply: 'build',
    closeBundle() {
      const distDir = path.join(rootDir, 'dist');
      const skipHidden = (src) => !path.basename(src).startsWith('.');

      for (const dir of ['assets/textures', 'assets/models']) {
        const src = path.join(rootDir, dir);
        if (fs.existsSync(src)) {
          fs.cpSync(src, path.join(distDir, dir), { recursive: true, filter: skipHidden });
        }
      }

      const runtimeFiles = [
        'assets/hdri/kloofendal_48d_partly_cloudy_puresky_2k.hdr',
        'data/lighting-bake.json',
        'data/osm-powell.json',
      ];
      for (const rel of runtimeFiles) {
        const src = path.join(rootDir, rel);
        if (fs.existsSync(src)) {
          const dest = path.join(distDir, rel);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.copyFileSync(src, dest);
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [copyRuntimeAssetsPlugin()],
});
