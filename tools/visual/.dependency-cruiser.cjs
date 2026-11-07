// Dependency rules for the DSFAV code. Used by gen/deps.mjs (paths are repo-relative).
// error = fails `depcruise` and is shown in red on the Code dependencies tab.
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Circular imports make modules hard to change and to test.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'web-must-not-import-api',
      severity: 'error',
      comment: 'The web app talks to the API over HTTP and shared types only.',
      from: { path: '^apps/web-nextjs/' },
      to: { path: '^apps/api-nestjs/' },
    },
    {
      name: 'api-must-not-import-web',
      severity: 'error',
      comment: 'The API must not depend on UI code.',
      from: { path: '^apps/api-nestjs/' },
      to: { path: '^apps/web-nextjs/' },
    },
    {
      name: 'shared-types-must-not-import-apps',
      severity: 'error',
      comment: 'Shared types are a leaf package.',
      from: { path: '^packages/shared-types/' },
      to: { path: '^apps/' },
    },
    {
      name: 'feature-must-not-import-other-feature-ui',
      severity: 'warn',
      comment: 'A feature may use its own ui/ folder, not the ui/ of another feature.',
      from: { path: '^apps/web-nextjs/src/features/([^/]+)/' },
      to: {
        path: '^apps/web-nextjs/src/features/[^/]+/ui/',
        pathNot: '^apps/web-nextjs/src/features/$1/',
      },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(node_modules|\\.next|dist|coverage|\\.turbo)' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      extensions: ['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs', '.json'],
      mainFields: ['module', 'main', 'types'],
    },
  },
};
