import { Request, Response, NextFunction } from 'express';
import { getSupabase } from './supabase';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'ADMIN' | 'CUSTOMER';
  name?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export async function authenticateUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader || typeof authHeader !== 'string') {
    req.user = undefined;
    return next();
  }

  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    req.user = undefined;
    return next();
  }

  const supabase = getSupabase();
  if (!supabase) {
    req.user = undefined;
    return next();
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (user && !error) {
      // Query profiles table for authoritative role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, name')
        .eq('id', user.id)
        .single();

      const role: 'ADMIN' | 'CUSTOMER' = profile?.role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';

      req.user = {
        id: user.id,
        email: user.email || '',
        role,
        name: profile?.name || user.email?.split('@')[0] || 'User',
      };
      return next();
    }
  } catch {
    // Token verification failed
  }

  req.user = undefined;
  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      error: 'Authentication required. Please log in to proceed.',
      code: 'UNAUTHORIZED',
    });
  }
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      error: 'Authentication required. Please log in as an administrator.',
      code: 'UNAUTHORIZED',
    });
  }

  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      error: 'Access denied. Administrator privileges required.',
      code: 'FORBIDDEN',
    });
  }

  next();
}
