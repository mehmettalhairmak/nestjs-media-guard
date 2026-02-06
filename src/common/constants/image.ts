export const IMAGE_CONFIG = {
  // Supported input formats
  ALLOWED_MIME_TYPES: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
  ] as const,

  ALLOWED_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'],

  // Output format
  OUTPUT_FORMAT: 'webp' as const,
  OUTPUT_MIME_TYPE: 'image/webp',
  OUTPUT_EXTENSION: '.webp',

  // Quality settings
  QUALITY: {
    HIGH: 90,
    MEDIUM: 80,
    LOW: 60,
    THUMBNAIL: 70,
  },

  // Size limits
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_DIMENSION: 4096, // Max width/height

  // Thumbnail settings
  THUMBNAIL: {
    WIDTH: 200,
    HEIGHT: 200,
    SUFFIX: '_thumb',
  },

  // Processed image settings
  PROCESSED: {
    MAX_WIDTH: 1920,
    MAX_HEIGHT: 1080,
    SUFFIX: '_processed',
  },
} as const;

export type AllowedMimeType = (typeof IMAGE_CONFIG.ALLOWED_MIME_TYPES)[number];
