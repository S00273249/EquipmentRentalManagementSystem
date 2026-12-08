import { Schema, model } from 'mongoose';
import { z } from 'zod';

/**
 * @openapi
 * components:
 *   schemas:
 *     RegisterInput:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - password
 *       properties:
 *         name:
 *           type: string
 *           example: Daniel
 *         email:
 *           type: string
 *           example: daniel@example.com
 *         password:
 *           type: string
 *           example: difficult password
 *     LoginInput:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           example: daniel@example.com
 *         password:
 *           type: string
 *           example: difficult password
 */

// Validate registration data before it reaches the authentication controller.
export const registerZSchema = z.object({
    name: z.string().min(1),
    email: z.email().toLowerCase(),
    password: z.string().min(6).max(64),
});

// Validate login credentials and normalise the email address to lowercase.
export const loginZSchema = z.object({
    email: z.email().toLowerCase(),
    password: z.string().min(1).max(64),
});

// Define how user documents are stored in MongoDB.
const userSchema = new Schema<IUser>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        passwordHash: { type: String, required: true, select: false }, // Exclude password hashes from normal queries.
    },
    { timestamps: true } // Automatically maintain createdAt and updatedAt.
);

export interface IUser {
    name: string;
    email: string;
    passwordHash: string;
}

export const UserModel = model<IUser>('User', userSchema);