import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { AppError } from './errors.js';
import { normalizeEmail, validateRegistration } from './validation.js';

export function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

export async function registerUser(prisma, input) {
  const data = validateRegistration(input);
  const passwordHash = await bcrypt.hash(data.password, 12);
  try {
    const user = await prisma.user.create({
      data: { name: data.name, email: data.email, passwordHash }
    });
    return publicUser(user);
  } catch (error) {
    if (error.code === 'P2002') throw new AppError(409, 'An account with that email already exists.');
    throw error;
  }
}

export async function loginUser(prisma, input) {
  const email = normalizeEmail(input.email);
  const password = typeof input.password === 'string' ? input.password : '';
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user && await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError(401, 'Invalid email or password.');
  return {
    token: jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn }),
    user: publicUser(user)
  };
}

export function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) throw new AppError(401, 'Authentication required.');
    const payload = jwt.verify(header.slice(7), config.jwtSecret);
    req.userId = payload.sub;
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError(401, 'Authentication required.'));
  }
}
