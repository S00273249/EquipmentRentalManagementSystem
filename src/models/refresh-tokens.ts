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
            index: true // Index the user reference for faster token lookups and deletion.
        },
        tokenHash: {
            type: String,
            required: true,
            unique: true,
            select: false // Exclude stored refresh-token hashes from normal queries.
        },
        expiresAt: {
            type: Date,
            required: true,
            expires: 0 // MongoDB TTL index automatically removes the document after this date.
        }
    },
    { timestamps: true }
);

// Create the RefreshToken model
export const RefreshTokenModel = model<IRefreshToken>('RefreshToken', refreshTokenSchema);
