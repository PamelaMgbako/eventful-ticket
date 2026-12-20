import { Request, Response, NextFunction } from "express";
import jwt from 'jsonwebtoken';

interface AuthTokenPayload {
  role: string;
  id:string
}

interface AuthLocals extends Record<string, any> {
  role: string;
  id: string
}

const authMiddleware = (
	req: Request,
  res: Response<{ message: string }, AuthLocals>,
	next: NextFunction
) => {

const authHeader = req.headers.authorization

if (!authHeader) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
}

if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: 'Invalid authorization header format.' });
}


const token = authHeader.slice("Bearer ".length).trim();

if (!token) {
  return res.status(401).json({ message: 'Access token is missing.' });
}

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  return res.status(500).json({ message: 'JWT secret is not configured.' });
}

try {
  const decodedToken = jwt.verify(token, jwtSecret as string);

  if (typeof decodedToken === 'string' || typeof (decodedToken as jwt.JwtPayload).role !== 'string' ||
  typeof (decodedToken as jwt.JwtPayload).id !== 'string') {
    return res.status(401).json({ message: 'Invalid token payload.' });
  }

  res.locals.role = (decodedToken as jwt.JwtPayload).role;
  res.locals.id = (decodedToken as jwt.JwtPayload).id;

  return next();

} catch (error: any) {
  return res.status(401).json({ message: `Invalid or expired token: ${error.message}` });
}
}


export default authMiddleware;