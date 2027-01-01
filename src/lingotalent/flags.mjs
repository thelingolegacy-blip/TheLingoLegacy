/**
 * LINGOtalent feature flags.
 * Anonymous venting is documented only and stays off for the MVP.
 * Preview identity is never enabled by default on the production Worker.
 */
export const LINGOTALENT_FLAGS = Object.freeze({
  product: 'LINGOtalent',
  route: '/lingotalent/',
  minAge: 16,
  matureAge: 18,
  anonymousVenting: false,
  anonymousVentingPlaceholder: true,
  publicLoginGated: true,
  sexualContentAllowed: false,
  talentPaysToApply: false,
  officialStudioPartnerships: false,
});

export function readRuntimeFlags(env = {}) {
  const environment = String(env.LINGO_ENVIRONMENT || env.CANONICAL_DOMAIN || '').toLowerCase();
  const productionHost = environment === 'thelingolegacy.com' || environment === 'production';
  const previewIdentity = String(env.LINGOTALENT_PREVIEW_IDENTITY || '') === 'true' && !productionHost;
  return {
    ...LINGOTALENT_FLAGS,
    enabled: String(env.LINGOTALENT_ENABLED || 'true') !== 'false',
    previewIdentity,
    identityConfigured: Boolean(env.FIREBASE_PROJECT_ID),
    d1Bound: Boolean(env.DB),
    r2Bound: Boolean(env.ASSET_BUCKET),
    productionHold: true,
  };
}
