// Status is the discriminator; the code only adds a stable, client-readable
// reason. Unknown statuses fall back to API_ERROR.
const STATUS_CODES: Record<number, string> = {
  400: 'VALIDATION_ERROR',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'DUPLICATE_ERROR',
  415: 'UNSUPPORTED_MEDIA_TYPE',
  422: 'VALIDATION_ERROR',
  429: 'RATE_LIMITED',
};

export const codeForStatus = (statusCode: number): string =>
  STATUS_CODES[statusCode] ?? 'API_ERROR';

/** Error a route handler throws when the request cannot be fulfilled. */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(message: string, statusCode = 500, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code ?? codeForStatus(statusCode);
    this.details = details;
  }
}
