# NestJS Media Guard

A production-ready REST API for secure media management with JWT authentication, resource-based authorization, image processing, and granular file access control.

## Features

- **JWT Authentication** - Access and refresh token flow with secure password hashing
- **Resource-Based Authorization** - File-level access control with owner and allowed users
- **Multi-Format Support** - JPEG, PNG, WebP, GIF, AVIF image uploads
- **Automatic Image Processing** - Sharp-powered optimization and WebP conversion
- **Thumbnail Generation** - Automatic 200x200 thumbnails for every upload
- **Permission Management** - Owners can grant/revoke access to specific users
- **Secure File Streaming** - No static file serving; all downloads pass through authentication
- **OpenAPI Documentation** - Full Swagger documentation for all endpoints

## Tech Stack

- **NestJS** - Progressive Node.js framework
- **MongoDB Atlas** - Cloud database with Mongoose ODM
- **Sharp** - High-performance image processing
- **Passport JWT** - JSON Web Token authentication
- **Swagger** - API documentation

## Prerequisites

- Node.js 18+
- MongoDB Atlas cluster (or local MongoDB)
- Yarn or npm

## Installation

```bash
# Clone the repository
git clone https://github.com/your-username/nestjs-media-guard.git
cd nestjs-media-guard

# Install dependencies
yarn install

# Copy environment file
cp .env.example .env
```

## Configuration

Update `.env` with your settings:

```env
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>/<db>
JWT_ACCESS_SECRET=your-secure-access-secret
JWT_REFRESH_SECRET=your-secure-refresh-secret
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
PORT=3000
```

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGO_URI` | MongoDB connection string | - |
| `JWT_ACCESS_SECRET` | Secret for access tokens | - |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | - |
| `UPLOAD_DIR` | Directory for uploaded files | `./uploads` |
| `MAX_FILE_SIZE` | Maximum file size in bytes | `5242880` (5MB) |
| `PORT` | Server port | `3000` |

## Running the Application

```bash
# Development
yarn start:dev

# Production build
yarn build
yarn start:prod
```

The API will be available at `http://localhost:3000`

Swagger documentation: `http://localhost:3000/api`

## Image Processing

All uploaded images are automatically processed:

| Variant | Description | Max Size | Quality |
|---------|-------------|----------|---------|
| **Original** | Full quality WebP | Original dimensions | 90% |
| **Processed** | Optimized WebP | 1920x1080 | 80% |
| **Thumbnail** | Square crop WebP | 200x200 | 70% |

### Supported Input Formats
- JPEG (.jpg, .jpeg)
- PNG (.png)
- WebP (.webp)
- GIF (.gif)
- AVIF (.avif)

### Output Format
All images are converted to WebP for optimal compression and quality.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login with email/password |
| POST | `/auth/refresh` | Refresh access token |

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users/me` | Get current user profile |

### Media

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/media/upload` | Upload image (JPEG, PNG, WebP, GIF, AVIF) |
| GET | `/media/my` | List user's media |
| GET | `/media/:id` | Get media metadata |
| GET | `/media/:id/download` | Download processed image |
| GET | `/media/:id/download/original` | Download original quality image |
| GET | `/media/:id/thumbnail` | Get thumbnail image |
| DELETE | `/media/:id` | Delete media (owner only) |
| GET | `/media/:id/permissions` | Get allowed users (owner only) |
| POST | `/media/:id/permissions` | Grant/revoke access (owner only) |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |

## Usage Examples

### Register a User

```bash
curl -X POST http://localhost:3000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@example.com","password":"Passw0rd!"}'
```

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@example.com","password":"Passw0rd!"}'
```

### Upload Image

```bash
# Supports JPEG, PNG, WebP, GIF, AVIF
curl -X POST http://localhost:3000/media/upload \
  -H 'Authorization: Bearer <ACCESS_TOKEN>' \
  -F 'file=@/path/to/image.png'
```

### Download Processed Image

```bash
curl -X GET http://localhost:3000/media/<MEDIA_ID>/download \
  -H 'Authorization: Bearer <ACCESS_TOKEN>' \
  -OJ
```

### Download Original Quality

```bash
curl -X GET http://localhost:3000/media/<MEDIA_ID>/download/original \
  -H 'Authorization: Bearer <ACCESS_TOKEN>' \
  -OJ
```

### Get Thumbnail

```bash
curl -X GET http://localhost:3000/media/<MEDIA_ID>/thumbnail \
  -H 'Authorization: Bearer <ACCESS_TOKEN>' \
  -o thumbnail.webp
```

### Grant Access to Another User

```bash
curl -X POST http://localhost:3000/media/<MEDIA_ID>/permissions \
  -H 'Authorization: Bearer <ACCESS_TOKEN>' \
  -H 'Content-Type: application/json' \
  -d '{"userId":"<USER_ID>","action":"add"}'
```

### Revoke Access

```bash
curl -X POST http://localhost:3000/media/<MEDIA_ID>/permissions \
  -H 'Authorization: Bearer <ACCESS_TOKEN>' \
  -H 'Content-Type: application/json' \
  -d '{"userId":"<USER_ID>","action":"remove"}'
```

## Data Models

### User

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `email` | string | User email (unique) |
| `passwordHash` | string | Bcrypt hashed password |
| `role` | enum | `user` or `admin` |
| `createdAt` | Date | Account creation timestamp |
| `updatedAt` | Date | Last update timestamp |

### Media

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `ownerId` | ObjectId | Reference to owner user |
| `fileName` | string | Original file name |
| `originalMimeType` | string | Original file MIME type |
| `mimeType` | string | Output MIME type (image/webp) |
| `format` | string | Output format (webp) |
| `original` | ImageVariant | Original image info |
| `processed` | ImageVariant | Processed image info |
| `thumbnail` | ImageVariant | Thumbnail image info |
| `allowedUserIds` | ObjectId[] | Users with access permission |
| `createdAt` | Date | Upload timestamp |

### ImageVariant

| Field | Type | Description |
|-------|------|-------------|
| `path` | string | File path on server |
| `size` | number | File size in bytes |
| `width` | number | Image width in pixels |
| `height` | number | Image height in pixels |

## Security

- Passwords hashed with bcrypt (12 rounds)
- Refresh tokens hashed before storage
- Access tokens expire in 15 minutes
- Refresh tokens expire in 7 days
- File access controlled by guards
- No static file serving
- Image validation via Sharp metadata

## Project Structure

```
src/
├── auth/
│   ├── dto/
│   ├── guards/
│   ├── strategies/
│   ├── auth.controller.ts
│   ├── auth.module.ts
│   └── auth.service.ts
├── common/
│   ├── constants/
│   ├── decorators/
│   └── filters/
├── health/
│   ├── health.controller.ts
│   └── health.module.ts
├── media/
│   ├── dto/
│   ├── guards/
│   ├── schemas/
│   ├── services/
│   │   └── image-processing.service.ts
│   ├── media.controller.ts
│   ├── media.module.ts
│   └── media.service.ts
├── users/
│   ├── dto/
│   ├── schemas/
│   ├── users.controller.ts
│   ├── users.module.ts
│   └── users.service.ts
├── app.module.ts
└── main.ts
```

## Testing

```bash
# Unit tests
yarn test

# E2E tests
yarn test:e2e

# Test coverage
yarn test:cov
```

## License

This project is [UNLICENSED](LICENSE).
