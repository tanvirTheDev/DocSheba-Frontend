/**
 * Generic API envelope returned by the Express backend.
 * Backend convention: `{ success, message, data, meta? }`.
 * If the backend introduces typegen we'll replace these by-hand types.
 */

export interface ApiSuccess<T> {
    success: true;
    message?: string;
    data: T;
    meta?: Record<string, unknown>;
}

export interface ApiFailure {
    success: false;
    message: string;
    errors?: Record<string, string[]> | string[];
}

export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

export class ApiError extends Error {
    public status: number;
    public errors?: ApiFailure["errors"];

    constructor(message: string, status: number, errors?: ApiFailure["errors"]) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.errors = errors;
    }
}
