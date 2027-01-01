import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';

function awaitImportCheck(file) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status === 0) return { ok: true };
  return { ok: false, error: (result.stderr || result.stdout || 'module syntax check failed').trim() };
}

const root = process.argv[2] || process.cwd();
const allHtmlFiles = [];
function walk(dir){
  for (const ent of fs.readdirSync(dir, {withFileTypes:true})){
    if (ent.name === '.git' || ent.name === 'node_modules') continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (ent.name.endsWith('.html')) allHtmlFiles.push(p);
  }
}
walk(root);
const errors=[];
const warn=[];
function rel(p){return path.relative(root,p)||'.'}
function requireJsonObject(file, requiredTopLevelKeys = []) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) { errors.push(`${file}: missing registry file`); return null; }
  try {
    const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
    for (const key of requiredTopLevelKeys) if (!(key in parsed)) errors.push(`${file}: missing top-level key ${key}`);
    return parsed;
  } catch (e) {
    errors.push(`${file}: invalid JSON: ${e.message}`);
    return null;
  }
}

const releaseManifest = requireJsonObject('config/release/lingo-legacy-v1.0.0-rc.json', ['schemaVersion', 'releaseName', 'includedSurfaces', 'verifiedGates', 'pendingHardLocks', 'rollbackReferences']);
const releaseRoutes = new Set(releaseManifest?.includedSurfaces || []);
if (releaseManifest) {
  if (releaseManifest.releaseName !== 'LINGO_LEGACY_v1.0.0_RC') errors.push('release manifest: unexpected releaseName');
  for (const route of ['/', '/living-universe/', '/studio-os/', '/production-lock/', '/launch-verification/', '/post-launch-ops/', '/release-notes/', '/live-test-run/', '/tester-feedback/', '/tester-invite/', '/social-launch-rollout/', '/launch-media-kit/', '/email-announcement/', '/day-one-monitoring/', '/launch-countdown/', '/live-beta-faq/', '/post-launch-recap/', '/beta-support/', '/rollback-drill/', '/content-calendar/', '/launch-readiness-scorecard/', '/tester-results-log/', '/known-issues/', '/launch-decision-log/', '/daily-standup/', '/stakeholder-update/', '/launch-risk-register/', '/asset-request-queue/', '/next-sprint-plan/', '/community-guidelines/', '/public-roadmap/', '/feedback-summary/', '/creator-outreach/', '/launch-metrics-glossary/', '/content-approvals/', '/partner-brief/', '/press-kit-checklist/', '/launch-retrospective/']) {
    if (!releaseRoutes.has(route)) errors.push(`release manifest missing surface: ${route}`);
  }
}

const canonRegistry = requireJsonObject('config/canon/canon-registry.json', ['schemaVersion', 'characters', 'brandRules']);
if (canonRegistry) for (const character of ['Kotton', 'Kimba', 'Jada']) if (!canonRegistry.characters?.[character]?.approved) errors.push(`canon registry: ${character} must be approved`);
const designTokens = requireJsonObject('config/design/design-tokens.json', ['schemaVersion', 'colors', 'typography', 'spacing', 'breakpoints']);
if (designTokens && Number(designTokens.spacing?.minimumTouchTargetPx) < 48) errors.push('design tokens: minimum touch target must be at least 48px');
const iconRegistry = requireJsonObject('config/icons/icon-registry.json', ['schemaVersion', 'icons']);
if (iconRegistry) {
  const iconEntries = iconRegistry.icons || [];
  const icons = new Set(iconEntries.map((icon) => icon.id));
  for (const icon of ['home', 'wallet', 'games', 'shop', 'studio', 'profile', 'rewards']) if (!icons.has(icon)) errors.push(`icon registry missing ${icon}`);
  for (const icon of iconEntries) {
    if (!icon.path) errors.push(`icon registry ${icon.id || 'unknown'} missing path`);
    const iconPath = String(icon.path || '').replace(/^\//, '');
    if (iconPath && !fs.existsSync(path.join(root, iconPath))) errors.push(`icon registry path missing for ${icon.id}: ${icon.path}`);
  }
}
const assetRegistry = requireJsonObject('config/assets/asset-registry.json', ['schemaVersion', 'assets', 'requiredFields']);
if (assetRegistry) for (const asset of assetRegistry.assets || []) for (const field of assetRegistry.requiredFields || []) if (!(field in asset)) errors.push(`asset registry ${asset.assetId || 'unknown'} missing ${field}`);

const envContractPath = path.join(root, 'config/production/env-contract.json');
if (fs.existsSync(envContractPath)) {
  try {
    const contract = JSON.parse(fs.readFileSync(envContractPath, 'utf8'));
    const required = new Set((contract.requiredProduction || []).map((item) => item.key));
    for (const key of ['SITE_URL','PUBLIC_SITE_URL','NEXT_PUBLIC_FIREBASE_API_KEY','NEXT_PUBLIC_FIREBASE_PROJECT_ID','NEXT_PUBLIC_FIREBASE_APP_ID']) {
      if (!required.has(key)) errors.push(`env contract missing required key: ${key}`);
    }
  } catch (e) { errors.push(`config/production/env-contract.json: invalid JSON: ${e.message}`); }
}

if (fs.existsSync(path.join(root,'manifest.webmanifest'))) {
  try { JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8')); } catch(e) { errors.push(`manifest.webmanifest: invalid JSON: ${e.message}`); }
}
const sitemap = path.join(root,'sitemap.xml');
if (fs.existsSync(sitemap)) {
  const text = fs.readFileSync(sitemap,'utf8');
  const sitemapRoutes = new Set(); let sitemapOrigin = '';
  for (const m of text.matchAll(/<loc>(.*?)<\/loc>/g)) {
    try { const url = new URL(m[1]); sitemapOrigin ||= url.origin; sitemapRoutes.add(url.pathname); }
    catch { errors.push(`sitemap.xml: invalid loc ${m[1]}`); }
  }
  for (const route of ['/', '/thats-my-lingo/', '/app/', '/loyalty-lane-apparel/', '/kottons-code/', '/privacy/', '/terms/', '/contact/']) {
    if (!sitemapRoutes.has(route)) errors.push(`sitemap.xml: missing canonical public route ${sitemapOrigin}${route}`);
  }
}

const forbiddenActivePatterns = [
  /\/_vercel\//i,
  /vercel\.app/i,
  /@vercel\//i,
  /vercel\s+(?:deploy|build|env|link)/i,
  /vercel\.com/i,
  /Vercel web layer/i,
  /Vercel deployment/i
];

// Scan the complete HTML surface for active retired-provider references.
for (const file of allHtmlFiles) {
  const relative = rel(file).replaceAll(path.sep, '/');
  if (relative.startsWith('vercel-hard-lock/')) continue;
  const text = fs.readFileSync(file,'utf8');
  const scanText = text.replace(/\/vercel-hard-lock\//gi, '/historical-provider-lock/');
  const activeFindings = [];
  for (const pattern of forbiddenActivePatterns) if (pattern.test(scanText)) activeFindings.push(pattern.toString());
  if (activeFindings.length) errors.push(`${relative}: retired Vercel execution/instrumentation reference(s): ${activeFindings.join(', ')}`);
}

// Deep syntax/link validation is intentionally limited to release-critical surfaces.
// Legacy/archive pages remain protected by the retired-provider scan but cannot block RC promotion
// solely because of historical links or scripts that are outside the current release manifest.
const releaseHtmlFiles = allHtmlFiles.filter((file) => {
  const r = '/' + rel(file).replaceAll(path.sep, '/').replace(/index\.html$/, '');
  const normalized = r.endsWith('/') ? r : `${r}/`;
  return releaseRoutes.has(r) || releaseRoutes.has(normalized) || (r === '/' && releaseRoutes.has('/'));
});

for (const file of releaseHtmlFiles) {
  const relative = rel(file).replaceAll(path.sep, '/');
  const text = fs.readFileSync(file,'utf8');
  const ids = new Set([...text.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]));
  let i=0;
  for (const m of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    i++;
    const attrs = m[1] || '';
    if (/\bsrc=/i.test(attrs)) continue;
    const code = m[2].trim(); if (!code) continue;
    if (/\btype\s*=\s*["']module["']/i.test(attrs)) {
      const tmp = path.join(root, `.static-module-check-${process.pid}-${i}.mjs`);
      try {
        fs.writeFileSync(tmp, code);
        const checked = awaitImportCheck(tmp);
        if (!checked.ok) errors.push(`${relative} script ${i}: ${checked.error}`);
      } finally {
        try { fs.unlinkSync(tmp); } catch {}
      }
      continue;
    }
    try { new vm.Script(code, {filename:`${relative}#script${i}`}); } catch(e) { errors.push(`${relative} script ${i}: ${e.message}`); }
  }
  for (const m of text.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
    const raw = m[1]; if (raw.includes('${')) continue;
    if (/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(raw)) continue;
    if (raw.startsWith('#')) { if (raw.length > 1 && !ids.has(raw.slice(1))) errors.push(`${relative}: missing anchor target ${raw}`); continue; }
    const [urlPath, hash] = raw.split('#');
    if (hash && !ids.has(hash) && (urlPath === '' || urlPath === path.posix.join('/', path.relative(root, file)).replace(/index\.html$/,''))) errors.push(`${relative}: missing anchor target #${hash}`);
    if (!urlPath || urlPath.startsWith('//')) continue;
    let target; if (urlPath.startsWith('/')) target = path.join(root, urlPath); else target = path.join(path.dirname(file), urlPath);
    const exists = fs.existsSync(target) || fs.existsSync(path.join(target,'index.html')) || fs.existsSync(`${target}.html`);
    if (!exists) errors.push(`${relative}: missing local asset/page ${raw}`);
  }
  if (!/<title>[^<]+<\/title>/i.test(text)) warn.push(`${relative}: missing <title>`);
  if (!/name=["']description["']/i.test(text)) warn.push(`${relative}: missing meta description`);
}

console.log(JSON.stringify({htmlFileCount: allHtmlFiles.length, releaseHtmlFileCount: releaseHtmlFiles.length, errors, warn}, null, 2));
if (errors.length) process.exit(1);
