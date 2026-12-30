// Static preview build: exports the site with data kept in the browser (no API, no database).
// Usage: npm run build:demo   (BASE_PATH=/repo-name for GitHub Pages project sites)
import { execSync } from 'node:child_process';
import { existsSync, renameSync, writeFileSync } from 'node:fs';
const api = 'src/app/api', off = '.api-off';
if (existsSync(api)) renameSync(api, off);
try { execSync('next build', { stdio: 'inherit', env: { ...process.env, DEMO_EXPORT: '1' } }); writeFileSync('out/.nojekyll', ''); }
finally { if (existsSync(off)) renameSync(off, api); }
