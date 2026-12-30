
import jwt from 'jsonwebtoken';

const COOKIE_NAME = 'owner_token';

const cookieOptions = {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 12 * 60 * 60 * 1000,
  path: '/'
};

export function signOwnerToken(username) {
  return jwt.sign(
    { sub: username, role: 'owner' },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  );
}

export function setOwnerCookie(res, token) {
  res.cookie(COOKIE_NAME, token, cookieOptions);
}

export function clearOwnerCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: cookieOptions.sameSite,
    secure: cookieOptions.secure,
    path: '/'
  });
}

export function requireOwnerAuth(req, res, next) {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : null;

  const token = req.cookies?.[COOKIE_NAME] || bearer;

  if (!token) {
    return res.status(401).json({
      error: 'Authentication required'
    });
  }

  try {
    req.owner = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({
      error: 'Invalid or expired session'
    });
  }
}
