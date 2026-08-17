// build.mjs
//
// Compiles src/main.ts (which imports App.svelte) into a single
// dist/bundle.js + dist/bundle.css, and copies public/index.html to dist/.
//
// esbuild does the module bundling (so you can freely `import` things
// inside App.svelte / main.ts, including plain .ts modules) and its own
// TypeScript transform. Svelte itself is only used as a compiler, wired in
// as a tiny inline esbuild plugin below - no extra svelte-loader or
// svelte-preprocess packages needed.

import esbuild from 'esbuild';
import { compile, compileModule } from 'svelte/compiler';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = 'dist';
const CSS_NS = 'svelte-css';
const minify = process.argv.includes('--minify');

/**
 * Svelte's compiler only understands plain JS inside <script> blocks - it
 * has no built-in TypeScript support. Since esbuild already ships a TS
 * transform, we reuse it here instead of pulling in svelte-preprocess:
 * find any <script lang="ts"> block, strip its types with esbuild, and
 * splice the plain-JS result back into the component source before handing
 * it to the Svelte compiler.
 */
function stripScriptTypes(source) {
  return source.replace(
    /<script((?:\s[^>]*)?)>([\s\S]*?)<\/script>/g,
    (fullMatch, attrs, code) => {
      if (!/lang\s*=\s*["']ts["']/.test(attrs)) return fullMatch;

      const { code: js } = esbuild.transformSync(code, {
        loader: 'ts',
        target: 'esnext',
        // The script block is transformed in isolation, so esbuild can't see
        // that an import (e.g. `greet`) is used out in the markup rather
        // than in the script itself. Without this, esbuild's default
        // "unused import" elision would silently drop it.
        tsconfigRaw: { compilerOptions: { verbatimModuleSyntax: true } },
      });

      const cleanedAttrs = attrs.replace(/\s*lang\s*=\s*["']ts["']/, '');
      return `<script${cleanedAttrs}>\n${js}</script>`;
    },
  );
}

/** @type {import('esbuild').Plugin} */
const sveltePlugin = {
  name: 'svelte',
  setup(build) {
    // .svelte.ts / .svelte.js "rune modules" - plain modules that use
    // $state/$derived/etc outside of a component. These runes are
    // compile-time macros, not real exports of the "svelte" package, so
    // the file has to go through the Svelte compiler's compileModule (not
    // just esbuild's TS stripping) before it's valid JS.
    build.onLoad({ filter: /\.svelte\.(ts|js)$/ }, (args) => {
      const raw = fs.readFileSync(args.path, 'utf8');
      const source = args.path.endsWith('.ts')
        ? esbuild.transformSync(raw, {
            loader: 'ts',
            target: 'esnext',
            tsconfigRaw: { compilerOptions: { verbatimModuleSyntax: true } },
          }).code
        : raw;

      const { js } = compileModule(source, { filename: args.path });
      return { contents: js.code, loader: 'js', resolveDir: path.dirname(args.path) };
    });

    // Compile .svelte files to JS. If the component has styles, inject a
    // synthetic import for them so esbuild picks the CSS up and bundles it
    // into a single output stylesheet alongside the JS.
    build.onLoad({ filter: /\.svelte$/ }, (args) => {
      const source = stripScriptTypes(fs.readFileSync(args.path, 'utf8'));
      const { js, css, warnings } = compile(source, {
        filename: args.path,
        css: 'external',
      });

      for (const warning of warnings) {
        console.warn(`[svelte] ${warning.filename}: ${warning.message}`);
      }

      let contents = js.code;
      if (css?.code) {
        contents = `import ${JSON.stringify(`${args.path}.css`)};\n${contents}`;
      }

      return { contents, loader: 'js', resolveDir: path.dirname(args.path) };
    });

    // Resolve the synthetic "<file>.svelte.css" imports created above into
    // a virtual module in the svelte-css namespace.
    build.onResolve({ filter: /\.svelte\.css$/ }, (args) => ({
      path: args.path,
      namespace: CSS_NS,
    }));

    build.onLoad({ filter: /.*/, namespace: CSS_NS }, (args) => {
      const sveltePath = args.path.replace(/\.css$/, '');
      const source = stripScriptTypes(fs.readFileSync(sveltePath, 'utf8'));
      const { css } = compile(source, { filename: sveltePath, css: 'external' });
      return { contents: css.code ?? '', loader: 'css' };
    });
  },
};

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

await esbuild.build({
  entryPoints: ['src/main.ts'],
  outfile: path.join(OUT_DIR, 'bundle.js'),
  bundle: true,
  minify,
  sourcemap: true,
  plugins: [sveltePlugin],
  logLevel: 'info',
});

// The service worker is its own entry point, not part of bundle.js - it
// has to be a separate file the browser can register by URL, and it runs
// in a completely different global scope (no DOM, no "svelte" component
// code needed, hence no svelte plugin here).
await esbuild.build({
  entryPoints: ['src/sw.ts'],
  outfile: path.join(OUT_DIR, 'sw.js'),
  bundle: true,
  minify,
  sourcemap: true,
  logLevel: 'info',
});

fs.copyFileSync('public/index.html', path.join(OUT_DIR, 'index.html'));
fs.copyFileSync('public/sample.html', path.join(OUT_DIR, 'sample.html'));

console.log(`\nBuild complete -> ${OUT_DIR}/`);
