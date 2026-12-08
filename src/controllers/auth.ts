import { CookieOptions, Request, Response } from 'express';
import { AuthService } from '../services/auth';
import { AppError, UnauthorizedError } from '../utils/apperrors';

const authService = new AuthService();

const REFRESH_COOKIE = 'refreshToken';

const refreshCookieOptions: CookieOptions = {
    httpOnly: true, // Prevent client-side JavaScript from accessing the refresh token.
    secure: false, // HTTPS only in production
    sameSite: 'strict', // Restrict the cookie from being sent with cross-site requests.
    path: '/api/v1/auth',
    maxAge: 24 * 60 * 60 * 1000,
};

// clearCookie needs the same options except for maxAge so the browser clears the correct cookie.
const { maxAge, ...clearCookieOptions } = refreshCookieOptions;

export class AuthController {
    /**
     * @openapi
     * /auth/register:
     *   post:
     *     summary: Register a new user
     *     tags:
     *       - Auth
     *     security: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/RegisterInput'
     *     responses:
     *       201:
     *         description: User created
     *       400:
     *         description: Validation failed
     *       409:
     *         description: User already exists
     *       500:
     *         description: Internal server error
     */
    register = async (req: Request, res: Response): Promise<void> => {
        try {
            const { name, email, password } = req.body;
            const user = await authService.register(name, email, password);

            res.status(201).json(user);
        } catch (error) {
            if (error instanceof AppError) {
                res.status(error.statusCode).json({ message: error.message });
                return;
            }

            res.status(500).json({ message: 'Internal server error' });
        }
    };

    /**
     * @openapi
     * /auth/login:
     *   post:
     *     summary: Log in and receive an access token
     *     tags:
     *       - Auth
     *     security: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/LoginInput'
     *     responses:
     *       200:
     *         description: Logged in successfully, returns an access token and sets a refresh token cookie
     *       400:
     *         description: Validation failed
     *       401:
     *         description: Invalid email or password
     *       500:
     *         description: Internal server error
     */
    login = async (req: Request, res: Response): Promise<void> => {
        try {
            const { email, password } = req.body;
            const { accessToken, refreshToken } = await authService.login(email, password);

            // Send the refresh token as an HTTP-only cookie and return the access token in the response body.
            res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions);
            res.status(200).json({ token: accessToken });
        } catch (error) {
            if (error instanceof AppError) {
                res.status(error.statusCode).json({ message: error.message });
                return;
            }

            res.status(500).json({ message: 'Internal server error' });
        }
    };

    /**
     * @openapi
     * /auth/me:
     *   get:
     *     summary: Get the currently authenticated user
     *     tags:
     *       - Auth
     *     security:
     *       - BearerAuth: []
     *     responses:
     *       200:
     *         description: The authenticated user's details
     *       401:
     *         description: Missing, invalid or expired token
     */
    me = async (req: Request, res: Response): Promise<void> => {
        try {
            // The authentication middleware attaches the verified JWT payload to req.user.
            const user = await authService.getUserById(req.user!.sub);

            res.status(200).json(user);
        } catch (error) {
            if (error instanceof AppError) {
                res.status(error.statusCode).json({ message: error.message });
                return;
            }

            res.status(500).json({ message: 'Internal server error' });
        }
    };

    /**
     * @openapi
     * /auth/me:
     *   delete:
     *     summary: Delete the currently authenticated user's account
     *     tags:
     *       - Auth
     *     security:
     *       - BearerAuth: []
     *     responses:
     *       204:
     *         description: User account deleted successfully
     *       401:
     *         description: Missing, invalid or expired token, or user not found
     *       500:
     *         description: Internal server error
     */
    deleteMe = async (req: Request, res: Response): Promise<void> => {
        try {
            await authService.deleteUserById(req.user!.sub);

            res.clearCookie(REFRESH_COOKIE, clearCookieOptions);
            res.sendStatus(204);
        } catch (error) {
            if (error instanceof AppError) {
                res.status(error.statusCode).json({ message: error.message });
                return;
            }

            res.status(500).json({ message: 'Internal server error' });
        }
    };

    /**
     * @openapi
     * /auth/refresh:
     *   post:
     *     summary: Get a new access token using the refreshToken cookie
     *     description: The refresh token is rotated, so a new cookie is set each time.
     *     tags:
     *       - Auth
     *     security: []
     *     responses:
     *       200:
     *         description: Returns a new access token
     *       401:
     *         description: Missing, invalid or expired refresh token
     */
    refresh = async (req: Request, res: Response): Promise<void> => {
        const oldToken = req.cookies?.[REFRESH_COOKIE];

        if (!oldToken) {
            throw new UnauthorizedError('No refresh token');
        }

        try {
            const { accessToken, refreshToken } = await authService.refresh(oldToken);

            res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions);
            res.status(200).json({ token: accessToken });
        } catch (error) {
            // Clear the invalid refresh cookie before passing the error on.
            res.clearCookie(REFRESH_COOKIE, clearCookieOptions);
            throw error;
        }
    };

    /**
     * @openapi
     * /auth/logout:
     *   post:
     *     summary: Log out and revoke the refresh token
     *     tags:
     *       - Auth
     *     security: []
     *     responses:
     *       204:
     *         description: Logged out successfully
     */
    logout = async (req: Request, res: Response): Promise<void> => {
        const token = req.cookies?.[REFRESH_COOKIE];

        if (token) {
            await authService.logout(token);
        }

        // Revoke the refresh token on the backend and remove its cookie from the browser.
        res.clearCookie(REFRESH_COOKIE, clearCookieOptions);
        res.sendStatus(204);
    };
}
