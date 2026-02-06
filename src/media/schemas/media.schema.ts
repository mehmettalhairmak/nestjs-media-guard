import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MediaDocument = Media & Document;

@Schema({ _id: false })
export class ImageVariant {
  @Prop({ required: true })
  path: string;

  @Prop({ required: true })
  size: number;

  @Prop({ required: true })
  width: number;

  @Prop({ required: true })
  height: number;
}

export const ImageVariantSchema = SchemaFactory.createForClass(ImageVariant);

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Media {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  ownerId: Types.ObjectId;

  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  originalMimeType: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  format: string;

  @Prop({ type: ImageVariantSchema, required: true })
  original: ImageVariant;

  @Prop({ type: ImageVariantSchema, required: true })
  processed: ImageVariant;

  @Prop({ type: ImageVariantSchema, required: true })
  thumbnail: ImageVariant;

  @Prop({ type: [Types.ObjectId], ref: 'User', default: [] })
  allowedUserIds: Types.ObjectId[];

  createdAt: Date;
}

export const MediaSchema = SchemaFactory.createForClass(Media);
