import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Request } from 'express';
import { MediaService } from '../media.service';
import type { JwtUser } from '../../common/decorators/current-user.decorator';
import type { MediaDocument } from '../schemas/media.schema';
import { ERROR_MESSAGES } from '../../common/constants';

interface RequestWithUser extends Request {
  user: JwtUser;
  media?: MediaDocument;
  params: { id?: string };
}

@Injectable()
export class MediaAccessGuard implements CanActivate {
  constructor(private mediaService: MediaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;
    const mediaId = request.params.id;

    if (!mediaId) {
      return true;
    }

    const media = await this.mediaService.findById(mediaId);

    if (!media) {
      throw new NotFoundException(ERROR_MESSAGES.MEDIA_NOT_FOUND);
    }

    const hasAccess = this.mediaService.hasAccess(media, user.userId);

    if (!hasAccess) {
      throw new ForbiddenException(ERROR_MESSAGES.ACCESS_DENIED);
    }

    request.media = media;
    return true;
  }
}
