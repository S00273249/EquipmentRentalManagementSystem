import { Request, Response, NextFunction } from 'express';
import { AuthService, TokenPayload } from '../services/auth';

// Extend Express Request so authenticated routes can access the verified JWT payload.
declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload;
        }
    }
}

const authService = new AuthService();

// Expects: Authorization: Bearer <token>
export const authenticateJWT = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
            message: 'Missing or invalid Authorization header',
        });
        return;
    }

    // Remove the "Bearer " prefix to extract the JWT.
    const token = authHeader.slice(7).trim();

    if (!token) {
        res.status(401).json({
            message: 'Missing or invalid Authorization header',
        });
        return;
    }

    try {
        // Verify the token and attach its payload to the request.
        req.user = authService.verifyToken(token);
        next();
    } catch {
        res.status(401).json({
            message: 'Invalid or expired token',
        });
    }
};
