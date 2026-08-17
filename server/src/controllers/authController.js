import bcrypt from 'bcryptjs';
import { Owner } from '../models/Owner.js';
import { signOwnerToken, setOwnerCookie, clearOwnerCookie } from '../middleware/auth.js';

// POST /api/auth/login
export async function login(req, res) {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const owner = await Owner.findOne({ username });
  if (!owner) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  const valid = await bcrypt.compare(password, owner.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  const token = signOwnerToken(owner.username);
  setOwnerCookie(res, token);
  res.json({ ok: true, username: owner.username, token });
}

// POST /api/auth/logout
export async function logout(req, res) {
  clearOwnerCookie(res);
  res.json({ ok: true });
}

// GET /api/auth/me — lets the owner panel check "am I still logged in?"
export async function me(req, res) {
  res.json({ username: req.owner.sub });
}
