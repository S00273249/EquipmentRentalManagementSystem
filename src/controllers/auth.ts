import { Request, Response } from 'express';
import { AuthService } from '../services/auth';
import { AppError } from '../utils/apperrors';

const authService = new AuthService();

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
     *     summary: Log in and receive a JWT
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
     *         description: Logged in successfully, returns a JWT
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
            const token = await authService.login(email, password);

            res.status(200).json({ token });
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
}
