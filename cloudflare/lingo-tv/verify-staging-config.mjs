import fs from 'node:fs';
import path from 'node:path';

const configPath = process.argv[2];
if (!configPath) {
  console.error('Usage: node verify-staging-config.mjs <wrangler-staging-config.json>');
  process.exit(2);
}
const absoluteConfigPath = path.resolve(configPath);
let config;
try { config = JSON.parse(fs.readFileSync(absoluteConfigPath, 'utf8')); }
catch (error) {
  console.error(JSON.stringify({ ok: false, error: 'Configuration is missing or invalid JSON.', detail: error.message }));
  process.exit(1);
}
const errors = [];
if (!String(config.name || '').endsWith('-staging')) errors.push('Worker name must end in -staging.');
if (config.workers_dev !== true) errors.push('Staging preview must use workers_dev=true; do not add production routes.');
if (Array.isArray(config.routes) && config.routes.length) errors.push('Staging config must not contain custom routes.');
if (config.vars?.DEPLOYMENT_ENV !== 'staging') errors.push('DEPLOYMENT_ENV must be staging.');
if (config.vars?.TV_NETWORK_ENABLED !== 'false') errors.push('TV_NETWORK_ENABLED must remain false by default.');
if (config.vars?.EMERGENCY_LOCK !== 'true') errors.push('EMERGENCY_LOCK must remain true by default.');
if (!config.main || !fs.existsSync(path.resolve(path.dirname(absoluteConfigPath), config.main))) errors.push('Worker entrypoint does not exist relative to this config.');
const d1 = config.d1_databases?.find((item) => item.binding === 'DB');
if (!d1 || !d1.database_id || d1.database_id.includes('REPLACE_')) errors.push('A real staging-only D1 database_id is required.');
const r2 = config.r2_buckets?.find((item) => item.binding === 'MEDIA_BUCKET');
if (!r2 || !String(r2.bucket_name || '').includes('staging') || String(r2.bucket_name || '').includes('REPLACE_')) errors.push('A dedicated staging quarantine R2 bucket is required.');
const coordinator = config.durable_objects?.bindings?.find((item) => item.name === 'BROADCAST_COORDINATOR' && item.class_name === 'BroadcastCoordinator');
if (!coordinator) errors.push('BroadcastCoordinator Durable Object binding is required.');
if (!config.migrations?.some((item) => item.tag === 'v1' && item.new_sqlite_classes?.includes('BroadcastCoordinator'))) errors.push('SQLite-backed Durable Object migration v1 is required.');
const identity = config.services?.find((item) => item.binding === 'IDENTITY_GATE');
if (!identity || !identity.service || identity.service.includes('REPLACE_')) errors.push('A verified staging LINGO ID service binding is required.');
for (const key of Object.keys(config.vars || {})) {
  if (/SECRET|TOKEN|PASSWORD|API_KEY/i.test(key)) errors.push('Secrets must use protected secret storage, not vars.');
}
if (errors.length) {
  console.error(JSON.stringify({ ok: false, gate: 'LINGO_TV_STAGING_CONFIG', errors }, null, 2));
  process.exit(1);
}
console.log(JSON.stringify({ ok: true, gate: 'LINGO_TV_STAGING_CONFIG', worker: config.name, deploymentEnvironment: 'staging', customRoutes: 0, tvNetworkEnabled: false, emergencyLock: true }, null, 2));
