import dotenv from "dotenv";
import { z } from "zod";

// Load environment variables from the .env file
dotenv.config();

// Define a schema for the environment variables using Zod
const envSchema = z.object({
    PORT: z.coerce.number().int().positive(),
    NODE_ENV: z.enum(["development", "test", "production"]),
    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
    MONGODB_DATABASE: z.string().min(1, "MONGODB_DATABASE is required"),
    JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    JWT_EXPIRES_IN: z.string().default("1h"),
    REFRESH_TOKEN_SECRET: z.string().min(32, "REFRESH_TOKEN_SECRET must be at least 32 characters"),
    REFRESH_TOKEN_EXPIRES_IN: z.string().default("7d"),
});

// Validate the environment variables against the schema
const result = envSchema.safeParse(process.env);

// If validation fails, log the error and exit the process
if (!result.success) {
    console.error("Environment validation failed");
    console.error(z.prettifyError(result.error));
    process.exit(1);
}

// Export the validated environment variables
export const env = {
    port: result.data.PORT,
    nodeEnv: result.data.NODE_ENV,
    mongoURI: result.data.MONGODB_URI,
    mongoDatabase: result.data.MONGODB_DATABASE,
    jwtSecret: result.data.JWT_SECRET,
    jwtExpiresIn: result.data.JWT_EXPIRES_IN,
    refreshTokenSecret: result.data.REFRESH_TOKEN_SECRET,
    refreshTokenExpiresIn: result.data.REFRESH_TOKEN_EXPIRES_IN,
};