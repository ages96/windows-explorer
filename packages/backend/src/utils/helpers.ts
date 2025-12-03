/**
 * Utility functions for common operations
 */

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code: string = "INTERNAL_ERROR"
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, "VALIDATION_ERROR");
    this.name = "ValidationError";
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404, "NOT_FOUND");
    this.name = "NotFoundError";
  }
}

export function isValidFolderName(name: string): boolean {
  if (!name || typeof name !== "string") return false;
  if (name.trim().length === 0) return false;
  if (name.length > 255) return false;
  // Disallow invalid path characters
  const invalidChars = /[<>:"|?*\\/]/;
  return !invalidChars.test(name);
}

export function isValidFileName(name: string): boolean {
  return isValidFolderName(name);
}

export function sanitizeFolderName(name: string): string {
  return name.trim().slice(0, 255);
}

export function formatErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return {
      error: error.code,
      message: error.message,
      statusCode: error.statusCode,
    };
  }

  if (error instanceof Error) {
    return {
      error: "INTERNAL_ERROR",
      message: error.message,
      statusCode: 500,
    };
  }

  return {
    error: "UNKNOWN_ERROR",
    message: "An unknown error occurred",
    statusCode: 500,
  };
}

export function buildPageInfo(page: number = 1, pageSize: number = 50) {
  const validPage = Math.max(1, page);
  const validPageSize = Math.min(Math.max(1, pageSize), 100);
  const skip = (validPage - 1) * validPageSize;

  return { page: validPage, pageSize: validPageSize, skip };
}
