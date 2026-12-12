export const WORLDWALK_AUTONOMY = Object.freeze({
  GUIDE: 'guide',
  SUGGEST: 'suggest',
  CONFIRM_EACH: 'confirm_each',
  SESSION_ASSIST: 'session_assist',
  ACCESSIBILITY_ASSIST: 'accessibility_assist',
});

const FORBIDDEN_ACTION_KINDS = new Set([
  'purchase', 'payment', 'cashout', 'account_change', 'data_delete',
  'external_message', 'external_booking', 'external_world_action',
]);

const CHILD_DISABLED_CAPABILITIES = new Set([
  'camera', 'microphone', 'location', 'contacts', 'biometrics',
  'social', 'external_links', 'purchase', 'payment',
]);

const SAFE_SESSION_KINDS = new Set(['navigation', 'game_control', 'learning']);
const SAFE_SESSION_RISKS = new Set(['low']);

function deny(reason, extra = {}) {
  return Object.freeze({ allowed: false, decision: 'DENY', reason, ...extra });
}

function allow(decision, reason, extra = {}) {
  return Object.freeze({ allowed: true, decision, reason, ...extra });
}

export function validateExperienceManifest(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    return { valid: false, errors: ['manifest must be an object'] };
  }
  if (manifest.schemaVersion !== '1.0') errors.push('schemaVersion must be 1.0');
  if (typeof manifest.id !== 'string' || !manifest.id.trim()) errors.push('id is required');
  if (typeof manifest.name !== 'string' || !manifest.name.trim()) errors.push('name is required');
  if (!['general', 'child', 'teen', 'adult'].includes(manifest.ageBand)) errors.push('ageBand is invalid');
  if (!Array.isArray(manifest.navigation) || manifest.navigation.some(item => !item || typeof item.id !== 'string')) {
    errors.push('navigation must be an array of objects with stable string ids');
  }
  if (!Array.isArray(manifest.actions) || manifest.actions.some(item =>
    !item || typeof item.id !== 'string' || typeof item.kind !== 'string' ||
    !['low', 'medium', 'high', 'critical'].includes(item.risk)
  )) errors.push('actions must declare id, kind and valid risk');
  if (!Array.isArray(manifest.capabilities)) errors.push('capabilities must be an array');
  if (manifest.actions && new Set(manifest.actions.map(item => item?.id)).size !== manifest.actions.length) {
    errors.push('action ids must be unique');
  }
  if (manifest.navigation && new Set(manifest.navigation.map(item => item?.id)).size !== manifest.navigation.length) {
    errors.push('navigation ids must be unique');
  }
  return { valid: errors.length === 0, errors };
}

export function authorizeWorldWalkAction({
  manifest,
  actionId,
  mode = WORLDWALK_AUTONOMY.GUIDE,
  confirmed = false,
  consent = {},
  grants = [],
  now = Date.now(),
  stopped = false,
  childMode = false,
}) {
  const validation = validateExperienceManifest(manifest);
  if (!validation.valid) return deny('invalid_experience_manifest', { errors: validation.errors });
  if (stopped) return deny('emergency_stop_active');

  const action = manifest.actions.find(item => item.id === actionId);
  if (!action) return deny('action_not_registered');

  if (FORBIDDEN_ACTION_KINDS.has(action.kind) || action.risk === 'critical') {
    return deny('action_outside_avatar_authority');
  }

  if (childMode || manifest.ageBand === 'child') {
    if (action.kind === 'social' || action.kind === 'external_link' || action.kind === 'purchase' || action.kind === 'payment') {
      return deny('child_mode_action_blocked');
    }
    const requested = manifest.capabilities.filter(capability => CHILD_DISABLED_CAPABILITIES.has(capability));
    if (requested.some(capability => consent[capability] !== true)) {
      // A manifest may describe capabilities without enabling them; they remain unavailable by default.
      if (action.requiresCapability && CHILD_DISABLED_CAPABILITIES.has(action.requiresCapability)) {
        return deny('child_mode_capability_not_guardian_enabled');
      }
    }
  }

  if (action.requiresCapability && consent[action.requiresCapability] !== true) {
    return deny('required_capability_consent_missing');
  }

  if (mode === WORLDWALK_AUTONOMY.GUIDE) return deny('guide_mode_never_executes');
  if (mode === WORLDWALK_AUTONOMY.SUGGEST) return allow('SUGGEST', 'user_action_required');
  if (mode === WORLDWALK_AUTONOMY.CONFIRM_EACH) {
    return confirmed ? allow('EXECUTE_AFTER_CONFIRMATION', 'explicit_action_confirmation')
      : deny('per_action_confirmation_required');
  }

  const grant = grants.find(item => item.actionId === actionId && item.expiresAt > now);
  if (!grant) return deny('active_session_grant_missing');
  if (grant.revoked === true) return deny('session_grant_revoked');

  if (mode === WORLDWALK_AUTONOMY.SESSION_ASSIST) {
    if (!SAFE_SESSION_KINDS.has(action.kind) || !SAFE_SESSION_RISKS.has(action.risk) || action.reversible !== true) {
      return deny('action_not_eligible_for_session_assist');
    }
    return allow('EXECUTE_WITHIN_SESSION_GRANT', 'bounded_session_grant');
  }

  if (mode === WORLDWALK_AUTONOMY.ACCESSIBILITY_ASSIST) {
    if (consent.accessibilityAssist !== true) return deny('accessibility_assist_not_enabled');
    if (!grant.accessibility === true) return deny('accessibility_grant_required');
    if (!SAFE_SESSION_KINDS.has(action.kind) || action.reversible !== true || action.risk === 'critical') {
      return deny('action_not_eligible_for_accessibility_assist');
    }
    return allow('EXECUTE_WITHIN_ACCESSIBILITY_GRANT', 'bounded_accessibility_grant');
  }

  return deny('unknown_autonomy_mode');
}

export async function executeWorldWalkAction({
  manifest,
  actionId,
  adapters,
  ...authorization
}) {
  const decision = authorizeWorldWalkAction({ manifest, actionId, ...authorization });
  if (!decision.allowed || decision.decision === 'SUGGEST') {
    return { ...decision, executed: false };
  }
  const action = manifest.actions.find(item => item.id === actionId);
  const adapter = adapters?.[action.kind];
  if (!adapter || typeof adapter.execute !== 'function') {
    return deny('registered_adapter_unavailable', { executed: false });
  }
  try {
    const result = await adapter.execute({ action, manifestId: manifest.id });
    return { ...decision, executed: true, result };
  } catch {
    return deny('adapter_execution_failed', { executed: false });
  }
}
