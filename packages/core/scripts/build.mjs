import { build, transformSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import { cp, rm, readFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const banner = { js: '/*! litha-espresso-loader | MIT */' };

// esbuild ne minifie pas le contenu des chaînes : on compacte nous-mêmes le CSS et le SVG embarqués.
const inlineAssets = {
  name: 'inline-assets',
  setup(b) {
    b.onLoad({ filter: /[\\/]src[\\/](styles|machine)\.js$/ }, (args) => {
      let code = readFileSync(args.path, 'utf8');
      if (/styles\.js$/.test(args.path)) {
        code = code.replace(/export const CSS = `([\s\S]*?)`;/, (_, css) => {
          const min = transformSync(css, { loader: 'css', minify: true }).code.trim();
          return 'export const CSS = ' + JSON.stringify(min) + ';';
        });
      } else {
        code = code.replace(/`\s*<svg[\s\S]*?<\/svg>`/, (svg) =>
          svg.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').replace(/`\s+/, '`')
        );
      }
      return { contents: code, loader: 'js' };
    });
  }
};

// les membres internes (préfixés « _ ») sont renommés pour alléger le bundle
const common = { bundle: true, minify: true, mangleProps: /^_[a-zA-Z]/, target: 'es2020', plugins: [inlineAssets], banner };

await rm('dist', { recursive: true, force: true });

// ESM, code partagé dans un chunk commun
await build({
  ...common,
  entryPoints: {
    index: 'src/index.js',
    element: 'src/element-auto.js',
    react: 'src/react.js',
    vue: 'src/vue.js'
  },
  outdir: 'dist',
  splitting: true,
  format: 'esm',
  external: ['react', 'vue'],
  chunkNames: 'chunks/[name]-[hash]'
});

// Build <script> pour CDN : window.LithaEspresso
await build({
  ...common,
  entryPoints: ['src/iife.js'],
  outfile: 'dist/litha-loader.iife.js',
  format: 'iife',
  globalName: 'LithaEspresso'
});

await cp('types', 'dist', { recursive: true });

const files = ['litha-loader.iife.js', ...(await readdir('dist/chunks')).map((f) => 'chunks/' + f)];
for (const f of files) {
  const buf = await readFile('dist/' + f);
  console.log(`dist/${f.padEnd(32)} ${(buf.length / 1024).toFixed(1)} kB  (gzip ${(gzipSync(buf).length / 1024).toFixed(1)} kB)`);
}
