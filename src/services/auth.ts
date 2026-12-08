import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { Types, mongo } from 'mongoose';
import { env } from '../config/env';
import { UserModel } from '../models/users';
import { RefreshTokenModel } from '../models/refresh-tokens';
import { UnauthorizedError, UserAlreadyExistsError } from '../utils/apperrors';

// What we put inside the access token. Never include secrets such as the password hash.
export interface TokenPayload {
    sub: string;
    email: string;
    name: string;
}

// What login and refresh return to the controller
export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

// How long a refresh token lasts: 1 day
export const REFRESH_TOKEN_MS = 24 * 60 * 60 * 1000;

export interface PublicUser {
    _id: string;
    name: string;
    email: string;
}

// Argon2id settings: 19 MiB memory, 2 iterations, 1 thread.
const hashOptions = {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
} as const;

export class AuthService {
    async register(name: string, email: string, password: string): Promise<PublicUser> {
        const passwordHash = await argon2.hash(password, hashOptions);

        try {
            const user = await UserModel.create({ name, email, passwordHash });

            // Return only public user details. Never expose the password hash.
            return {
                _id: user._id.toString(),
                name: user.name,
                email: user.email,
            };
        } catch (error) {
            // MongoDB error 11000 indicates a duplicate unique field, such as email.
            if (error instanceof mongo.MongoServerError && error.code === 11000) {
                throw new UserAlreadyExistsError();
            }

            throw error;
        }
    }

    createToken(payload: TokenPayload): string {
        // Sign the access token using the server secret and configured expiry.
        return jwt.sign(payload, env.jwtSecret, {
            algorithm: 'HS256',
            expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
        });
    }

    verifyToken(token: string): TokenPayload {
        // Only accept tokens signed using HS256.
        return jwt.verify(token, env.jwtSecret, {
            algorithms: ['HS256'],
        }) as TokenPayload;
    }

    // Hash the refresh token before storing it in the database.
    private hashRefreshToken(token: string): string {
        return crypto.createHash('sha256').update(token).digest('hex');
    }

    // Create a new access token and refresh token pair and save the refresh token.
    private async issueTokens(user: { _id: Types.ObjectId; email: string; name: string }): Promise<AuthTokens> {
        // Generate a long random refresh token.
        const refreshToken = crypto.randomBytes(32).toString('base64url');

        // Store only the hash; the original refresh token is returned to the client.
        await RefreshTokenModel.create({
            tokenHash: this.hashRefreshToken(refreshToken),
            userId: user._id,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_MS),
        });

        const accessToken = this.createToken({
            sub: user._id.toString(),
            email: user.email,
            name: user.name,
        });

        return { accessToken, refreshToken };
    }

    async login(email: string, password: string): Promise<AuthTokens> {
        // Explicitly include passwordHash because the User model hides it by default.
        const user = await UserModel.findOne({ email }).select('+passwordHash');

        if (!user) {
            throw new UnauthorizedError('Invalid email or password');
        }

        const valid = await argon2.verify(user.passwordHash, password);

        if (!valid) {
            throw new UnauthorizedError('Invalid email or password');
        }

        // Re-hash the password if the Argon2 settings have changed.
        if (argon2.needsRehash(user.passwordHash, hashOptions)) {
            user.passwordHash = await argon2.hash(password, hashOptions);
            await user.save();
        }

        return this.issueTokens(user);
    }

    // Exchange an existing refresh token for a new pair of tokens.
    async refresh(refreshToken: string): Promise<AuthTokens> {
        // Delete the existing token before issuing a replacement, preventing it from being reused.
        const stored = await RefreshTokenModel.findOneAndDelete({
            tokenHash: this.hashRefreshToken(refreshToken),
        });

        // Check expiry ourselves because the MongoDB TTL index does not run immediately.
        if (!stored || stored.expiresAt < new Date()) {
            throw new UnauthorizedError('Invalid or expired refresh token');
        }

        const user = await UserModel.findById(stored.userId);

        if (!user) {
            throw new UnauthorizedError('User not found');
        }

        return this.issueTokens(user);
    }

    // Delete the stored refresh token so it cannot be used again.
    async logout(refreshToken: string): Promise<void> {
        await RefreshTokenModel.deleteOne({
            tokenHash: this.hashRefreshToken(refreshToken),
        });
    }

    async getUserById(id: string): Promise<PublicUser> {
        const user = await UserModel.findById(id).lean();

        if (!user) {
            throw new UnauthorizedError('User not found');
        }

        return {
            _id: user._id.toString(),
            name: user.name,
            email: user.email,
        };
    }

    // Delete a user account and all refresh tokens belonging to that user.
    async deleteUserById(id: string): Promise<void> {
        const user = await UserModel.findByIdAndDelete(id);

        if (!user) {
            throw new UnauthorizedError('User not found');
        }

        // Remove the user's remaining refresh tokens so their sessions cannot continue.
        await RefreshTokenModel.deleteMany({ userId: user._id });
    }
}
