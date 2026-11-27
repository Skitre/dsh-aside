import { defineConfig } from 'tsdown'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  name: string
}

const PLATFORM_MODULES = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  'react-dom/client',
  '@deepseek-ai/cordis',
  '@deepseek-ai/dsh-client-ui-slots',
  '@deepseek-ai/dsh-client-web-react',
  '@deepseek-ai/dsh-client-ui-primitives',
  '@deepseek-ai/dsh-client-ui-attachment',
  '@deepseek-ai/dsh-client-schema-form',
]

function dshClientModulePlugin(packageName: string) {
  return {
    name: 'dsh-client-module',
    renderChunk(code: string) {
      const wrapped = [
        `window.__ModuleLoader__.load({`,
        `  id: ${JSON.stringify(packageName)},`,
        `  factory: (require) => {`,
        `    var module = { exports: {} };`,
        `    var exports = module.exports;`,
        code,
        `    return module.exports;`,
        `  }`,
        `});`,
        ``,
      ].join('\n')
      return { code: wrapped, map: null }
    },
  }
}

export default defineConfig([
  {
    entry: { index: 'src/index.ts' },
    outDir: 'lib',
    format: ['esm'],
    platform: 'node',
    target: 'node22',
    tsconfig: 'tsconfig.json',
    dts: true,
    clean: true,
    fixedExtension: false,
    deps: {
      neverBundle: [/^@deepseek-ai\//],
    },
  },
  {
    entry: { client: 'src/client/index.tsx' },
    outDir: 'lib',
    format: ['cjs'],
    target: 'es2022',
    tsconfig: 'tsconfig.client.json',
    dts: false,
    clean: false,
    fixedExtension: false,
    outExtensions: () => ({ js: '.js' }),
    inputOptions: {
      platform: 'browser',
    },
    deps: {
      neverBundle: PLATFORM_MODULES,
    },
    plugins: [dshClientModulePlugin(pkg.name)],
  },
])
