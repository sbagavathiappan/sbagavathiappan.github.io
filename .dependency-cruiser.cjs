/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
    forbidden: [
        {
            name: 'no-js-to-functions',
            severity: 'error',
            comment: 'Browser code must not import Cloudflare Functions',
            from: { path: '^js/' },
            to: { path: '^functions/' },
        },
        {
            name: 'no-functions-to-js',
            severity: 'error',
            comment: 'Workers code must not import browser modules',
            from: { path: '^functions/' },
            to: { path: '^js/' },
        },
        {
            name: 'lib-not-to-api',
            severity: 'error',
            comment: '_lib is shared server utilities; api is HTTP layer',
            from: { path: '^functions/_lib/' },
            to: { path: '^functions/api/' },
        },
    ],
    options: {
        doNotFollow: { path: 'node_modules' },
        exclude: { path: 'node_modules|\\.git|images|docs|skills|scripts|semgrep' },
        tsPreCompilationDeps: false,
        combinedDependencies: true,
    },
};