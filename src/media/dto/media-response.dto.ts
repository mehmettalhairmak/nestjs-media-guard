import { ApiProperty } from '@nestjs/swagger';
import { SWAGGER } from '../../common/constants';

export class ImageVariantDto {
  @ApiProperty({ example: 102400, description: 'File size in bytes' })
  size: number;

  @ApiProperty({ example: 1920, description: 'Image width in pixels' })
  width: number;

  @ApiProperty({ example: 1080, description: 'Image height in pixels' })
  height: number;
}

export class MediaResponseDto {
  @ApiProperty({
    example: SWAGGER.EXAMPLES.OBJECT_ID,
    description: SWAGGER.FIELDS.MEDIA_ID,
  })
  id: string;

  @ApiProperty({
    example: SWAGGER.EXAMPLES.OBJECT_ID,
    description: SWAGGER.FIELDS.OWNER_ID,
  })
  ownerId: string;

  @ApiProperty({
    example: SWAGGER.EXAMPLES.FILE_NAME,
    description: SWAGGER.FIELDS.FILE_NAME,
  })
  fileName: string;

  @ApiProperty({
    example: 'image/jpeg',
    description: 'Original file MIME type',
  })
  originalMimeType: string;

  @ApiProperty({
    example: 'image/webp',
    description: 'Processed file MIME type',
  })
  mimeType: string;

  @ApiProperty({
    example: 'webp',
    description: 'Output format',
  })
  format: string;

  @ApiProperty({
    type: ImageVariantDto,
    description: 'Original image info',
  })
  original: ImageVariantDto;

  @ApiProperty({
    type: ImageVariantDto,
    description: 'Processed/optimized image info',
  })
  processed: ImageVariantDto;

  @ApiProperty({
    type: ImageVariantDto,
    description: 'Thumbnail image info',
  })
  thumbnail: ImageVariantDto;

  @ApiProperty({
    example: SWAGGER.EXAMPLES.DATE,
    description: SWAGGER.FIELDS.UPLOAD_DATE,
  })
  createdAt: Date;
}
