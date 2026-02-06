import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserResponseDto } from './dto/user-response.dto';
import { SWAGGER } from '../common/constants';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: SWAGGER.USERS.ME.SUMMARY })
  @ApiOkResponse({
    description: SWAGGER.USERS.ME.SUCCESS,
    type: UserResponseDto,
  })
  @ApiUnauthorizedResponse({ description: SWAGGER.COMMON.UNAUTHORIZED })
  async getMe(@CurrentUser('userId') userId: string): Promise<UserResponseDto> {
    const user = await this.usersService.findById(userId);

    return {
      id: user!._id.toString(),
      email: user!.email,
      role: user!.role,
      createdAt: user!.createdAt,
    };
  }
}
