export const ERROR_MESSAGES = {
  // Auth errors
  EMAIL_ALREADY_EXISTS: 'Email already exists',
  INVALID_CREDENTIALS: 'Invalid credentials',
  INVALID_REFRESH_TOKEN: 'Invalid refresh token',
  USER_NOT_FOUND: 'User not found',
  UNAUTHORIZED: 'Unauthorized',
  JWT_SECRET_NOT_DEFINED: 'JWT_ACCESS_SECRET is not defined',

  // Media errors
  MEDIA_NOT_FOUND: 'Media not found',
  NO_FILE_PROVIDED: 'No file provided',
  FILE_SIZE_EXCEEDED: (maxSizeMB: number) =>
    `File size exceeds maximum allowed size of ${maxSizeMB}MB`,
  ACCESS_DENIED: 'You do not have permission to access this media',
  OWNER_ONLY: 'Only the owner can perform this action',

  // Image processing errors
  UNSUPPORTED_IMAGE_FORMAT: (formats: string) =>
    `Unsupported image format. Allowed formats: ${formats}`,
  IMAGE_PROCESSING_FAILED: 'Failed to process image',
  THUMBNAIL_NOT_FOUND: 'Thumbnail not found',
  INVALID_IMAGE_FILE: 'Invalid or corrupted image file',
  IMAGE_TOO_LARGE: (maxDimension: number) =>
    `Image dimensions exceed maximum allowed size of ${maxDimension}px`,

  // General errors
  INTERNAL_SERVER_ERROR: 'Internal server error',
} as const;
