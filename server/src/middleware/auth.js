import jwt from 'jsonwebtoken';

const COOKIE_NAME = 'owner_token';

export function signOwnerToken(username) {
  return jwt.sign({ sub: username, role: 'owner' }, process.env.JWT_SECRET, {
    expiresIn: '12h'
  });
}

export function setOwnerCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 12 * 60 * 60 * 1000
  });
}

export function clearOwnerCookie(res) {
  res.clearCookie(COOKIE_NAME);
}

// Protects every /api/admin/* route. Reads the JWT from either the
// httpOnly cookie (browser owner panel) or an Authorization: Bearer
// header (useful for curl/testing). No valid token -> 401, matching the
// brief's "unprotected panel is a fail" rule.
export function requireOwnerAuth(req, res, next) {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : null;
  const token = req.cookies?.[COOKIE_NAME] || bearer;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    req.owner = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}
