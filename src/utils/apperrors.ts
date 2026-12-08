export class AppError extends Error {
    constructor(message: string, public statusCode: number) {
        super(message);
        this.name = this.constructor.name;

        // Restore the correct prototype so instanceof works with custom error classes.
        Object.setPrototypeOf(this, new.target.prototype);
    }
}

// Represents a registration attempt using an email address that already exists.
export class UserAlreadyExistsError extends AppError {
    constructor() {
        super('User already exists', 409);
    }
}

// Represents a request that cannot be authorised.
export class UnauthorizedError extends AppError {
    constructor(message: string) {
        super(message, 401);
    }
}