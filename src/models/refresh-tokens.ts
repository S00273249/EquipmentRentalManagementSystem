import { Schema, model, Types } from 'mongoose';

// Define the TypeScript interface for a refresh token document
export interface IRefreshToken {
    userId: Types.ObjectId;
    tokenHash: string;
    expiresAt: Date;
}

// Define the Mongoose schema for refresh tokens
const refreshTokenSchema = new Schema<IRefreshToken>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true
        },
        tokenHash: {
            type: String,
            required: true,
            unique: true,
            select: false
        },
        expiresAt: {
            type: Date,
            required: true,
            expires: 0
        }
    },
    { timestamps: true }
);

// Create the RefreshToken model
export const RefreshTokenModel = model<IRefreshToken>('RefreshToken', refreshTokenSchema);
