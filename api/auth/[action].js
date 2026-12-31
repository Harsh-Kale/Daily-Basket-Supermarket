import bcrypt from 'bcryptjs';
import { connectDB } from '../_lib/db.js';
import { User } from '../_lib/models/User.js';
import {
  clearAuthCookie,
  getAuthUserFromRequest,
  requireAuth,
  setAuthCookie,
  signAuthToken,
} from '../_lib/auth.js';
import { formatZodError, handleMethodNotAllowed, sendError } from '../_lib/http.js';
import { checkRateLimit, getClientIp } from '../_lib/rateLimit.js';
import { ensureSeeded } from '../_lib/seedData.js';
import { loginSchema, profileUpdateSchema, registerSchema } from '../_lib/validation.js';

export default async function handler(req, res) {
  const action = req.query?.action;

  try {
    await connectDB();
    if (process.env.NODE_ENV !== 'production') {
      await ensureSeeded();
    }

    if (action === 'register') {
      if (req.method !== 'POST') return handleMethodNotAllowed(res, ['POST']);
      const ip = getClientIp(req);
      const limit = checkRateLimit(`register:${ip}`, { maxRequests: 15, windowMs: 60_000 });
      if (!limit.allowed) {
        return sendError(res, 429, 'Too many registration attempts. Please try again shortly.');
      }

      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Validation failed',
          issues: formatZodError(parsed.error),
        });
      }

      const { name, email, phone, password } = parsed.data;
      const existing = await User.findOne({ email });
      if (existing) {
        return sendError(res, 409, 'An account with this email already exists.');
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({
        name,
        email,
        phone,
        passwordHash,
        role: 'customer',
      });

      const token = signAuthToken(user);
      setAuthCookie(res, token);
      return res.status(201).json({ user: user.toSafeJSON() });
    }

    if (action === 'login') {
      if (req.method !== 'POST') return handleMethodNotAllowed(res, ['POST']);
      const ip = getClientIp(req);
      const limit = checkRateLimit(`login:${ip}`, { maxRequests: 25, windowMs: 60_000 });
      if (!limit.allowed) {
        return sendError(res, 429, 'Too many login attempts. Please wait a minute.');
      }

      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Validation failed',
          issues: formatZodError(parsed.error),
        });
      }

      const { email, password } = parsed.data;
      const user = await User.findOne({ email });
      if (!user) {
        return sendError(res, 401, 'Invalid email or password.');
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return sendError(res, 401, 'Invalid email or password.');
      }

      const token = signAuthToken(user);
      setAuthCookie(res, token);
      return res.status(200).json({ user: user.toSafeJSON() });
    }

    if (action === 'logout') {
      if (req.method !== 'POST') return handleMethodNotAllowed(res, ['POST']);
      clearAuthCookie(res);
      return res.status(200).json({ message: 'Logged out successfully.' });
    }

    if (action === 'me') {
      if (req.method !== 'GET') return handleMethodNotAllowed(res, ['GET']);
      const authPayload = getAuthUserFromRequest(req);
      if (!authPayload) {
        return res.status(200).json({ user: null });
      }
      const user = await User.findById(authPayload.sub);
      if (!user) {
        clearAuthCookie(res);
        return res.status(200).json({ user: null });
      }
      return res.status(200).json({ user: user.toSafeJSON() });
    }

    if (action === 'profile') {
      if (req.method !== 'PUT') return handleMethodNotAllowed(res, ['PUT']);
      const authPayload = requireAuth(req, res);
      if (!authPayload) return;

      const parsed = profileUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Validation failed',
          issues: formatZodError(parsed.error),
        });
      }

      const updates = {};
      if (parsed.data.name !== undefined) updates.name = parsed.data.name;
      if (parsed.data.phone !== undefined) updates.phone = parsed.data.phone;
      if (parsed.data.addresses !== undefined) updates.addresses = parsed.data.addresses;

      const updated = await User.findByIdAndUpdate(
        authPayload.sub,
        { $set: updates },
        { new: true, runValidators: true }
      );
      if (!updated) return sendError(res, 404, 'User not found.');
      return res.status(200).json({ user: updated.toSafeJSON() });
    }

    return sendError(res, 404, 'Unknown auth action.');
  } catch (err) {
    console.error('Auth API error:', err);
    return sendError(res, 500, 'Authentication service error.');
  }
}
