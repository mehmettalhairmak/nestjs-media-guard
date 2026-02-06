import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import * as fs from 'fs';
import { MediaService } from './media.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { MediaAccessGuard } from './guards/media-access.guard';
import { MediaOwnerGuard } from './guards/media-owner.guard';
import { MediaResponseDto } from './dto/media-response.dto';
import { PermissionDto, PermissionResponseDto } from './dto/permission.dto';
import { MediaDocument } from './schemas/media.schema';
import { SWAGGER, IMAGE_CONFIG } from '../common/constants';

@ApiTags('Media')
@ApiBearerAuth()
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  private toMediaResponse(media: MediaDocument): MediaResponseDto {
    return {
      id: media._id.toString(),
      ownerId: media.ownerId.toString(),
      fileName: media.fileName,
      originalMimeType: media.originalMimeType,
      mimeType: media.mimeType,
      format: media.format,
      original: {
        size: media.original.size,
        width: media.original.width,
        height: media.original.height,
      },
      processed: {
        size: media.processed.size,
        width: media.processed.width,
        height: media.processed.height,
      },
      thumbnail: {
        size: media.thumbnail.size,
        width: media.thumbnail.width,
        height: media.thumbnail.height,
      },
      createdAt: media.createdAt,
    };
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: IMAGE_CONFIG.MAX_FILE_SIZE },
    }),
  )
  @ApiOperation({ summary: SWAGGER.MEDIA.UPLOAD.SUMMARY })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: SWAGGER.MEDIA.UPLOAD.FILE_DESC,
        },
      },
      required: ['file'],
    },
  })
  @ApiCreatedResponse({
    description: SWAGGER.MEDIA.UPLOAD.SUCCESS,
    type: MediaResponseDto,
  })
  @ApiBadRequestResponse({ description: SWAGGER.MEDIA.UPLOAD.BAD_REQUEST })
  @ApiUnauthorizedResponse({ description: SWAGGER.COMMON.UNAUTHORIZED })
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser('userId') userId: string,
  ): Promise<MediaResponseDto> {
    const media = await this.mediaService.upload(file, userId);
    return this.toMediaResponse(media);
  }

  @Get('my')
  @ApiOperation({ summary: SWAGGER.MEDIA.MY.SUMMARY })
  @ApiOkResponse({
    description: SWAGGER.MEDIA.MY.SUCCESS,
    type: [MediaResponseDto],
  })
  @ApiUnauthorizedResponse({ description: SWAGGER.COMMON.UNAUTHORIZED })
  async getMyMedia(
    @CurrentUser('userId') userId: string,
  ): Promise<MediaResponseDto[]> {
    const mediaList = await this.mediaService.findByOwner(userId);
    return mediaList.map((media) => this.toMediaResponse(media));
  }

  @Get(':id')
  @UseGuards(MediaAccessGuard)
  @ApiOperation({ summary: SWAGGER.MEDIA.GET_BY_ID.SUMMARY })
  @ApiOkResponse({
    description: SWAGGER.MEDIA.GET_BY_ID.SUCCESS,
    type: MediaResponseDto,
  })
  @ApiNotFoundResponse({ description: SWAGGER.COMMON.NOT_FOUND })
  @ApiForbiddenResponse({ description: SWAGGER.COMMON.FORBIDDEN })
  @ApiUnauthorizedResponse({ description: SWAGGER.COMMON.UNAUTHORIZED })
  async getById(@Param('id') id: string): Promise<MediaResponseDto> {
    const media = await this.mediaService.findById(id);
    return this.toMediaResponse(media!);
  }

  @Get(':id/download')
  @UseGuards(MediaAccessGuard)
  @ApiOperation({ summary: SWAGGER.MEDIA.DOWNLOAD.SUMMARY })
  @ApiOkResponse({
    description: SWAGGER.MEDIA.DOWNLOAD.SUCCESS,
    content: {
      'image/webp': {
        schema: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiNotFoundResponse({ description: SWAGGER.COMMON.NOT_FOUND })
  @ApiForbiddenResponse({ description: SWAGGER.COMMON.FORBIDDEN })
  @ApiUnauthorizedResponse({ description: SWAGGER.COMMON.UNAUTHORIZED })
  async download(@Param('id') id: string, @Res() res: Response): Promise<void> {
    const media = await this.mediaService.findById(id);
    const filePath = this.mediaService.getFilePath(media!, 'processed');

    res.setHeader('Content-Type', this.mediaService.getMimeType());
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${media!.fileName.replace(/\.[^/.]+$/, '')}.webp"`,
    );

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  }

  @Get(':id/download/original')
  @UseGuards(MediaAccessGuard)
  @ApiOperation({ summary: SWAGGER.MEDIA.DOWNLOAD_ORIGINAL.SUMMARY })
  @ApiOkResponse({
    description: SWAGGER.MEDIA.DOWNLOAD_ORIGINAL.SUCCESS,
    content: {
      'image/webp': {
        schema: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiNotFoundResponse({ description: SWAGGER.COMMON.NOT_FOUND })
  @ApiForbiddenResponse({ description: SWAGGER.COMMON.FORBIDDEN })
  @ApiUnauthorizedResponse({ description: SWAGGER.COMMON.UNAUTHORIZED })
  async downloadOriginal(
    @Param('id') id: string,
    @Res() res: Response,
  ): Promise<void> {
    const media = await this.mediaService.findById(id);
    const filePath = this.mediaService.getFilePath(media!, 'original');

    res.setHeader('Content-Type', this.mediaService.getMimeType());
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${media!.fileName.replace(/\.[^/.]+$/, '')}_original.webp"`,
    );

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  }

  @Get(':id/thumbnail')
  @UseGuards(MediaAccessGuard)
  @ApiOperation({ summary: SWAGGER.MEDIA.THUMBNAIL.SUMMARY })
  @ApiOkResponse({
    description: SWAGGER.MEDIA.THUMBNAIL.SUCCESS,
    content: {
      'image/webp': {
        schema: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiNotFoundResponse({ description: SWAGGER.COMMON.NOT_FOUND })
  @ApiForbiddenResponse({ description: SWAGGER.COMMON.FORBIDDEN })
  @ApiUnauthorizedResponse({ description: SWAGGER.COMMON.UNAUTHORIZED })
  async getThumbnail(
    @Param('id') id: string,
    @Res() res: Response,
  ): Promise<void> {
    const media = await this.mediaService.findById(id);
    const filePath = this.mediaService.getFilePath(media!, 'thumbnail');

    res.setHeader('Content-Type', this.mediaService.getMimeType());
    res.setHeader('Cache-Control', 'public, max-age=31536000');

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  }

  @Delete(':id')
  @UseGuards(MediaOwnerGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: SWAGGER.MEDIA.DELETE.SUMMARY })
  @ApiOkResponse({ description: SWAGGER.MEDIA.DELETE.SUCCESS })
  @ApiNotFoundResponse({ description: SWAGGER.COMMON.NOT_FOUND })
  @ApiForbiddenResponse({ description: SWAGGER.COMMON.OWNER_FORBIDDEN })
  @ApiUnauthorizedResponse({ description: SWAGGER.COMMON.UNAUTHORIZED })
  async delete(@Param('id') id: string): Promise<void> {
    const media = await this.mediaService.findById(id);
    await this.mediaService.delete(media!);
  }

  @Get(':id/permissions')
  @UseGuards(MediaOwnerGuard)
  @ApiOperation({ summary: SWAGGER.MEDIA.PERMISSIONS.GET_SUMMARY })
  @ApiOkResponse({
    description: SWAGGER.MEDIA.PERMISSIONS.SUCCESS,
    type: PermissionResponseDto,
  })
  @ApiNotFoundResponse({ description: SWAGGER.COMMON.NOT_FOUND })
  @ApiForbiddenResponse({ description: SWAGGER.COMMON.OWNER_VIEW_FORBIDDEN })
  @ApiUnauthorizedResponse({ description: SWAGGER.COMMON.UNAUTHORIZED })
  async getPermissions(
    @Param('id') id: string,
  ): Promise<PermissionResponseDto> {
    const media = await this.mediaService.findById(id);

    return {
      allowedUserIds: media!.allowedUserIds.map((id) => id.toString()),
    };
  }

  @Post(':id/permissions')
  @UseGuards(MediaOwnerGuard)
  @ApiOperation({ summary: SWAGGER.MEDIA.PERMISSIONS.UPDATE_SUMMARY })
  @ApiOkResponse({
    description: SWAGGER.MEDIA.PERMISSIONS.UPDATE_SUCCESS,
    type: PermissionResponseDto,
  })
  @ApiNotFoundResponse({ description: SWAGGER.COMMON.USER_OR_MEDIA_NOT_FOUND })
  @ApiForbiddenResponse({ description: SWAGGER.COMMON.OWNER_UPDATE_FORBIDDEN })
  @ApiUnauthorizedResponse({ description: SWAGGER.COMMON.UNAUTHORIZED })
  async updatePermissions(
    @Param('id') id: string,
    @Body() permissionDto: PermissionDto,
  ): Promise<PermissionResponseDto> {
    const media = await this.mediaService.findById(id);
    const updated = await this.mediaService.updatePermissions(
      media!,
      permissionDto.userId,
      permissionDto.action,
    );

    return {
      allowedUserIds: updated.allowedUserIds.map((id) => id.toString()),
    };
  }
}
