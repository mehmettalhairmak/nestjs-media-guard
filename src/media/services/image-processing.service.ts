import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs';
import { IMAGE_CONFIG, ERROR_MESSAGES } from '../../common/constants';

export interface ProcessedImageResult {
  originalPath: string;
  processedPath: string;
  thumbnailPath: string;
  originalSize: number;
  processedSize: number;
  thumbnailSize: number;
  width: number;
  height: number;
  format: string;
}

export interface ImageMetadata {
  width: number;
  height: number;
  format: string;
  size: number;
}

@Injectable()
export class ImageProcessingService {
  private readonly logger = new Logger(ImageProcessingService.name);

  async validateImage(
    buffer: Buffer,
    mimeType: string,
  ): Promise<ImageMetadata> {
    // Check MIME type
    if (
      !IMAGE_CONFIG.ALLOWED_MIME_TYPES.includes(
        mimeType as (typeof IMAGE_CONFIG.ALLOWED_MIME_TYPES)[number],
      )
    ) {
      throw new BadRequestException(
        ERROR_MESSAGES.UNSUPPORTED_IMAGE_FORMAT(
          IMAGE_CONFIG.ALLOWED_MIME_TYPES.join(', '),
        ),
      );
    }

    try {
      const metadata = await sharp(buffer).metadata();

      if (!metadata.width || !metadata.height) {
        throw new BadRequestException(ERROR_MESSAGES.INVALID_IMAGE_FILE);
      }

      // Check dimensions
      if (
        metadata.width > IMAGE_CONFIG.MAX_DIMENSION ||
        metadata.height > IMAGE_CONFIG.MAX_DIMENSION
      ) {
        throw new BadRequestException(
          ERROR_MESSAGES.IMAGE_TOO_LARGE(IMAGE_CONFIG.MAX_DIMENSION),
        );
      }

      return {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format || 'unknown',
        size: buffer.length,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error('Image validation failed', error);
      throw new BadRequestException(ERROR_MESSAGES.INVALID_IMAGE_FILE);
    }
  }

  async processImage(
    buffer: Buffer,
    outputDir: string,
    baseFileName: string,
  ): Promise<ProcessedImageResult> {
    const originalPath = path.join(
      outputDir,
      `${baseFileName}_original${IMAGE_CONFIG.OUTPUT_EXTENSION}`,
    );
    const processedPath = path.join(
      outputDir,
      `${baseFileName}${IMAGE_CONFIG.PROCESSED.SUFFIX}${IMAGE_CONFIG.OUTPUT_EXTENSION}`,
    );
    const thumbnailPath = path.join(
      outputDir,
      `${baseFileName}${IMAGE_CONFIG.THUMBNAIL.SUFFIX}${IMAGE_CONFIG.OUTPUT_EXTENSION}`,
    );

    try {
      // Get original metadata
      const metadata = await sharp(buffer).metadata();

      // Save original as WebP (optimized but not resized)
      const originalBuffer = await sharp(buffer)
        .webp({ quality: IMAGE_CONFIG.QUALITY.HIGH })
        .toBuffer();

      fs.writeFileSync(originalPath, originalBuffer);

      // Create processed version (resized if needed)
      let processedSharp = sharp(buffer);

      if (
        (metadata.width && metadata.width > IMAGE_CONFIG.PROCESSED.MAX_WIDTH) ||
        (metadata.height && metadata.height > IMAGE_CONFIG.PROCESSED.MAX_HEIGHT)
      ) {
        processedSharp = processedSharp.resize(
          IMAGE_CONFIG.PROCESSED.MAX_WIDTH,
          IMAGE_CONFIG.PROCESSED.MAX_HEIGHT,
          { fit: 'inside', withoutEnlargement: true },
        );
      }

      const processedBuffer = await processedSharp
        .webp({ quality: IMAGE_CONFIG.QUALITY.MEDIUM })
        .toBuffer();

      fs.writeFileSync(processedPath, processedBuffer);

      // Create thumbnail
      const thumbnailBuffer = await sharp(buffer)
        .resize(IMAGE_CONFIG.THUMBNAIL.WIDTH, IMAGE_CONFIG.THUMBNAIL.HEIGHT, {
          fit: 'cover',
          position: 'center',
        })
        .webp({ quality: IMAGE_CONFIG.QUALITY.THUMBNAIL })
        .toBuffer();

      fs.writeFileSync(thumbnailPath, thumbnailBuffer);

      // Get processed dimensions
      const processedMetadata = await sharp(processedBuffer).metadata();

      return {
        originalPath,
        processedPath,
        thumbnailPath,
        originalSize: originalBuffer.length,
        processedSize: processedBuffer.length,
        thumbnailSize: thumbnailBuffer.length,
        width: processedMetadata.width || 0,
        height: processedMetadata.height || 0,
        format: IMAGE_CONFIG.OUTPUT_FORMAT,
      };
    } catch (error) {
      // Clean up any created files on error
      this.cleanupFiles([originalPath, processedPath, thumbnailPath]);
      this.logger.error('Image processing failed', error);
      throw new BadRequestException(ERROR_MESSAGES.IMAGE_PROCESSING_FAILED);
    }
  }

  async getImageInfo(filePath: string): Promise<ImageMetadata> {
    const buffer = fs.readFileSync(filePath);
    const metadata = await sharp(buffer).metadata();

    return {
      width: metadata.width || 0,
      height: metadata.height || 0,
      format: metadata.format || 'unknown',
      size: buffer.length,
    };
  }

  cleanupFiles(filePaths: string[]): void {
    for (const filePath of filePaths) {
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (error) {
        this.logger.warn(`Failed to cleanup file: ${filePath}`, error);
      }
    }
  }
}
