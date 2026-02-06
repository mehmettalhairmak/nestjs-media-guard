export const VALIDATION_MESSAGES = {
  INVALID_EMAIL: 'Invalid email format',
  PASSWORD_MIN_LENGTH: 'Password must be at least 8 characters',
  PASSWORD_REQUIREMENTS:
    'Password must contain uppercase, lowercase, number, and special character',
  INVALID_USER_ID: 'Invalid user ID',
  INVALID_ACTION: 'Action must be "add" or "remove"',
} as const;
