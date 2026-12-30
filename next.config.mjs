// DEMO_EXPORT=1 builds a static preview (no server, data in the browser) for GitHub Pages.
// Without it, this is the full app: pages + API routes (src/app/api) + PostgreSQL.
// The demo build script moves src/app/api aside while exporting, since a static site has no server.
const demo = process.env.DEMO_EXPORT === '1';
const basePath = process.env.BASE_PATH || '';

/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: false,
  output: demo ? 'export' : undefined,
  basePath,
  trailingSlash: demo,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_DEMO: demo ? '1' : process.env.NEXT_PUBLIC_DEMO || '' },
  serverExternalPackages: ['@electric-sql/pglite'],
  eslint: { ignoreDuringBuilds: true },
};
