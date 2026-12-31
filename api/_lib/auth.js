import jwt from 'jsonwebtoken';
import { parse, serialize } from 'cookie';

export const AUTH_COOKIE_NAME = 'db_auth_token';
const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET environment variable is required in production.');
    }
    return 'dailybasket-dev-secret-do-not-use-in-prod';
  }
  return secret;
}

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
    },
    getJwtSecret(),
    { expiresIn: TOKEN_MAX_AGE_SECONDS }
  );
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
}

export function setAuthCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production';
  const serialized = serialize(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: TOKEN_MAX_AGE_SECONDS,
  });
  res.setHeader('Set-Cookie', serialized);
}

export function clearAuthCookie(res) {
  const isProd = process.env.NODE_ENV === 'production';
  const serialized = serialize(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  res.setHeader('Set-Cookie', serialized);
}

export function getAuthUserFromRequest(req) {
  const cookieHeader = req.headers?.cookie || '';
  const cookies = parse(cookieHeader);
  const token = cookies[AUTH_COOKIE_NAME];
  if (!token) return null;

  try {
    return verifyAuthToken(token);
  } catch {
    return null;
  }
}

export function requireAuth(req, res) {
  const user = getAuthUserFromRequest(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return null;
  }
  return user;
}

export function requireAdmin(req, res) {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (user.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden: Admin access required.' });
    return null;
  }
  return user;
}
