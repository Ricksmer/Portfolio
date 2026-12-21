/**
 * Deprecated legacy passcode endpoint.
 * Password changes are now handled securely via Supabase Auth (`supabase.auth.updateUser`).
 */
export default async function handler(_req, res) {
  return res.status(410).json({
    error: 'Legacy passcode auth removed. Update credentials via Supabase Auth.'
  });
}
