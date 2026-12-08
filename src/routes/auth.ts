import { Router } from 'express';
import { AuthController } from '../controllers/auth';
import { validate } from '../middleware/validate.middleware';
import { authenticateJWT } from '../middleware/auth.middleware';
import { loginZSchema, registerZSchema } from '../models/users';

const router = Router();
const authController = new AuthController();

// Validate registration and login request bodies before passing them to the controller.
router.post('/register', validate(registerZSchema), authController.register);
router.post('/login', validate(loginZSchema), authController.login);

// Refresh and logout use the refresh-token cookie rather than the access-token header.
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

// Require a valid access token to retrieve or delete the authenticated user's account.
router.get('/me', authenticateJWT, authController.me);
router.delete('/me', authenticateJWT, authController.deleteMe);

export default router;
