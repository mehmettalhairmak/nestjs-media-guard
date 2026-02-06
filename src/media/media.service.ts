import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { Media, MediaDocument } from './schemas/media.schema';
import { PermissionAction } from './dto/permission.dto';
import { UsersService } from '../users/users.service';
import { ImageProcessingService } from './services/image-processing.service';
import { ERROR_MESSAGES, IMAGE_CONFIG } from '../common/constants';

export type ImageVariant = 'original' | 'processed' | 'thumbnail';

@Injectable()
export class MediaService {
  private uploadDir: string;

  constructor(
    @InjectModel(Media.name) private mediaModel: Model<MediaDocument>,
    private configService: ConfigService,
    private usersService: UsersService,
    private imageProcessingService: ImageProcessingService,
  ) {
    this.uploadDir =
      this.configService.get<string>('UPLOAD_DIR') || './uploads';
    this.ensureUploadDir();
  }

  private ensureUploadDir(): void {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async upload(
    file: Express.Multer.File,
    ownerId: string,
  ): Promise<MediaDocument> {
    if (!file) {
      throw new BadRequestException(ERROR_MESSAGES.NO_FILE_PROVIDED);
    }

    // Check file size
    const maxSize =
      this.configService.get<number>('MAX_FILE_SIZE') ||
      IMAGE_CONFIG.MAX_FILE_SIZE;
    if (file.size > maxSize) {
      throw new BadRequestException(
        ERROR_MESSAGES.FILE_SIZE_EXCEEDED(maxSize / 1024 / 1024),
      );
    }

    // Validate image
    const metadata = await this.imageProcessingService.validateImage(
      file.buffer,
      file.mimetype,
    );

    // Generate unique filename
    const baseFileName = uuidv4();

    // Process image (creates original, processed, and thumbnail)
    const result = await this.imageProcessingService.processImage(
      file.buffer,
      this.uploadDir,
      baseFileName,
    );

    // Get dimensions for processed and thumbnail
    const processedInfo = await this.imageProcessingService.getImageInfo(
      result.processedPath,
    );
    const thumbnailInfo = await this.imageProcessingService.getImageInfo(
      result.thumbnailPath,
    );

    const media = new this.mediaModel({
      ownerId: new Types.ObjectId(ownerId),
      fileName: file.originalname,
      originalMimeType: file.mimetype,
      mimeType: IMAGE_CONFIG.OUTPUT_MIME_TYPE,
      format: IMAGE_CONFIG.OUTPUT_FORMAT,
      original: {
        path: result.originalPath,
        size: result.originalSize,
        width: metadata.width,
        height: metadata.height,
      },
      processed: {
        path: result.processedPath,
        size: result.processedSize,
        width: processedInfo.width,
        height: processedInfo.height,
      },
      thumbnail: {
        path: result.thumbnailPath,
        size: result.thumbnailSize,
        width: thumbnailInfo.width,
        height: thumbnailInfo.height,
      },
      allowedUserIds: [],
    });

    return media.save();
  }

  async findById(id: string): Promise<MediaDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.mediaModel.findById(id).exec();
  }

  async findByOwner(ownerId: string): Promise<MediaDocument[]> {
    return this.mediaModel
      .find({ ownerId: new Types.ObjectId(ownerId) })
      .exec();
  }

  hasAccess(media: MediaDocument, userId: string): boolean {
    const isOwner = media.ownerId.toString() === userId;
    const isAllowed = media.allowedUserIds.some(
      (id) => id.toString() === userId,
    );
    return isOwner || isAllowed;
  }

  async delete(media: MediaDocument): Promise<void> {
    // Delete all image variants
    const filesToDelete = [
      media.original.path,
      media.processed.path,
      media.thumbnail.path,
    ];

    this.imageProcessingService.cleanupFiles(filesToDelete);

    await this.mediaModel.findByIdAndDelete(media._id).exec();
  }

  async updatePermissions(
    media: MediaDocument,
    userId: string,
    action: PermissionAction,
  ): Promise<MediaDocument> {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new NotFoundException(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    const userObjectId = new Types.ObjectId(userId);

    if (action === PermissionAction.ADD) {
      const alreadyAllowed = media.allowedUserIds.some(
        (id) => id.toString() === userId,
      );

      if (!alreadyAllowed) {
        media.allowedUserIds.push(userObjectId);
      }
    } else if (action === PermissionAction.REMOVE) {
      media.allowedUserIds = media.allowedUserIds.filter(
        (id) => id.toString() !== userId,
      );
    }

    return media.save();
  }

  getFilePath(
    media: MediaDocument,
    variant: ImageVariant = 'processed',
  ): string {
    switch (variant) {
      case 'original':
        return media.original.path;
      case 'thumbnail':
        return media.thumbnail.path;
      case 'processed':
      default:
        return media.processed.path;
    }
  }

  getMimeType(): string {
    return IMAGE_CONFIG.OUTPUT_MIME_TYPE;
  }
}
