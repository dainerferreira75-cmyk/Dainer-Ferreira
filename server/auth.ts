import crypto from 'node:crypto';
import type { CookieOptions, Request, Response } from 'express';

export const SESSION_COOKIE_NAME = 'mi_portal_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 días

const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  return runtimeFallbackSecret;
}

export interface SessionPayload {
  uid: number;
  nombre: string;
  correo: string;
  iat: number;
  exp: number;
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function signData(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
}

export function createSessionToken(user: {
  id: number;
  nombre: string;
  correo: string;
}): string {
  const now = Date.now();
  const payload: SessionPayload = {
    uid: user.id,
    nombre: user.nombre,
    correo: user.correo,
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const signature = signData(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expectedSig = signData(encoded);
  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(encoded)) as SessionPayload;
    if (
      typeof parsed.uid !== 'number' ||
      typeof parsed.correo !== 'string' ||
      typeof parsed.nombre !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isHttpsContext(req: Request): boolean {
  const forwardedProto = req.headers['x-forwarded-proto'];
  if (typeof forwardedProto === 'string') {
    return forwardedProto.split(',')[0].trim() === 'https';
  }
  return req.secure || process.env.NODE_ENV === 'production';
}

export function getSessionCookieOptions(req: Request): CookieOptions {
  const https = isHttpsContext(req);
  if (https) {
    return {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      partitioned: true,
      path: '/',
      maxAge: SESSION_TTL_MS,
    };
  }
  return {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS,
  };
}

export function setSessionCookie(
  req: Request,
  res: Response,
  user: { id: number; nombre: string; correo: string }
): void {
  const token = createSessionToken(user);
  res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions(req));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const opts = getSessionCookieOptions(req);
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    partitioned: opts.partitioned,
    path: '/',
  });
}

export function verifyCsrfProtection(req: Request): boolean {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return true;
  }

  const customHeader = req.headers['x-requested-with'];
  if (customHeader === 'MiPortal') {
    return true;
  }

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  if (origin && host) {
    try {
      const originUrl = new URL(origin);
      const expectedHost = host.split(',')[0].trim();
      if (originUrl.host === expectedHost) {
        return true;
      }
    } catch {
      return false;
    }
  }

  return false;
}
