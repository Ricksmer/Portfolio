/**
 * Deprecated legacy auth endpoint.
 * Authentication is now handled directly by Supabase Auth (bcrypt + JWT + RLS).
 */
export default async function handler(_req, res) {
  return res.status(410).json({
    error: 'Legacy passcode auth removed. Authenticate via Supabase Auth.'
  });
}
