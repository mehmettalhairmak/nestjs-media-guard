import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { ImageProcessingService } from './services/image-processing.service';
import { Media, MediaSchema } from './schemas/media.schema';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Media.name, schema: MediaSchema }]),
    UsersModule,
  ],
  controllers: [MediaController],
  providers: [MediaService, ImageProcessingService],
  exports: [MediaService],
})
export class MediaModule {}
