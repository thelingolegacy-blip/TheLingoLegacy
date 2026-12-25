/**
 * LINGO TV + Community Hub staging entry point.
 *
 * Deliberately fail-closed until identity, SAAAE, shared rate-limit,
 * Supabase repository, realtime ticket, and release-gate adapters are
 * independently implemented and accepted. The D1 binding is reserved
 * for isolated staging validation only; this entry point does not query it.
 */
export default {
  async fetch() {
    return new Response(JSON.stringify({
      ok: false,
      code: 'STAGING_ADAPTERS_NOT_CONFIGURED',
      error: 'LINGO TV staging is not enabled until its required adapters are accepted.',
    }), {
      status: 503,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
      },
    });
  },
};
