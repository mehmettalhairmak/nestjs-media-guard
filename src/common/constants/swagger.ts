export const SWAGGER = {
  // Auth
  AUTH: {
    REGISTER: {
      SUMMARY: 'Register a new user',
      SUCCESS: 'User registered successfully',
      CONFLICT: 'Email already exists',
    },
    LOGIN: {
      SUMMARY: 'Login with email and password',
      SUCCESS: 'Login successful',
      UNAUTHORIZED: 'Invalid credentials',
    },
    REFRESH: {
      SUMMARY: 'Refresh access token',
      SUCCESS: 'Token refreshed successfully',
      UNAUTHORIZED: 'Invalid refresh token',
    },
  },

  // Users
  USERS: {
    ME: {
      SUMMARY: 'Get current user profile',
      SUCCESS: 'Current user profile',
    },
  },

  // Media
  MEDIA: {
    UPLOAD: {
      SUMMARY: 'Upload an image (JPEG, PNG, WebP, GIF, AVIF)',
      SUCCESS: 'Image uploaded and processed successfully',
      BAD_REQUEST: 'Invalid file type or size',
      FILE_DESC: 'Image file (JPEG, PNG, WebP, GIF, AVIF - max 5MB)',
    },
    MY: {
      SUMMARY: 'Get all media owned by current user',
      SUCCESS: 'List of user media',
    },
    GET_BY_ID: {
      SUMMARY: 'Get media metadata by ID',
      SUCCESS: 'Media metadata',
    },
    DOWNLOAD: {
      SUMMARY: 'Download processed image',
      SUCCESS: 'Image file stream (WebP)',
    },
    DOWNLOAD_ORIGINAL: {
      SUMMARY: 'Download original quality image',
      SUCCESS: 'Original image file stream (WebP)',
    },
    THUMBNAIL: {
      SUMMARY: 'Get thumbnail image',
      SUCCESS: 'Thumbnail image stream (WebP)',
    },
    DELETE: {
      SUMMARY: 'Delete media (owner only)',
      SUCCESS: 'Media deleted successfully',
    },
    PERMISSIONS: {
      GET_SUMMARY: 'Get media permissions (owner only)',
      UPDATE_SUMMARY: 'Update media permissions (owner only)',
      SUCCESS: 'List of allowed user IDs',
      UPDATE_SUCCESS: 'Permissions updated',
    },
  },

  // Health
  HEALTH: {
    SUMMARY: 'Health check endpoint',
    SUCCESS: 'Service is healthy',
  },

  // Common responses
  COMMON: {
    UNAUTHORIZED: 'Unauthorized',
    FORBIDDEN: 'Access denied',
    NOT_FOUND: 'Media not found',
    OWNER_FORBIDDEN: 'Only owner can delete',
    OWNER_VIEW_FORBIDDEN: 'Only owner can view permissions',
    OWNER_UPDATE_FORBIDDEN: 'Only owner can update permissions',
    USER_OR_MEDIA_NOT_FOUND: 'Media or user not found',
  },

  // Field descriptions
  FIELDS: {
    EMAIL: 'User email address',
    PASSWORD: 'User password',
    PASSWORD_DESC:
      'Password (min 8 chars, must include uppercase, lowercase, number, special char)',
    ACCESS_TOKEN: 'JWT access token',
    REFRESH_TOKEN: 'JWT refresh token',
    REFRESH_TOKEN_DESC: 'Refresh token',
    USER_ID: 'User ID',
    USER_ROLE: 'User role',
    CREATED_AT: 'Account creation date',
    MEDIA_ID: 'Media ID',
    OWNER_ID: 'Owner user ID',
    FILE_NAME: 'Original file name',
    MIME_TYPE: 'MIME type',
    FILE_SIZE: 'File size in bytes',
    UPLOAD_DATE: 'Upload date',
    PERMISSION_USER_ID: 'User ID to grant/revoke permission',
    PERMISSION_ACTION: 'Action to perform (add/remove)',
    ALLOWED_USER_IDS: 'List of allowed user IDs',
  },

  // Examples
  EXAMPLES: {
    EMAIL: 'user@example.com',
    PASSWORD: 'Passw0rd!',
    JWT_TOKEN: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    OBJECT_ID: '507f1f77bcf86cd799439011',
    DATE: '2024-01-01T00:00:00.000Z',
    FILE_NAME: 'image.jpeg',
    MIME_TYPE: 'image/webp',
    FILE_SIZE: 1024000,
  },
} as const;
