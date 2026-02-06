import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { Public } from '../common/decorators/public.decorator';
import { SWAGGER } from '../common/constants';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: SWAGGER.AUTH.REGISTER.SUMMARY })
  @ApiCreatedResponse({
    description: SWAGGER.AUTH.REGISTER.SUCCESS,
    type: AuthResponseDto,
  })
  @ApiConflictResponse({ description: SWAGGER.AUTH.REGISTER.CONFLICT })
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: SWAGGER.AUTH.LOGIN.SUMMARY })
  @ApiOkResponse({
    description: SWAGGER.AUTH.LOGIN.SUCCESS,
    type: AuthResponseDto,
  })
  @ApiUnauthorizedResponse({ description: SWAGGER.AUTH.LOGIN.UNAUTHORIZED })
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(loginDto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: SWAGGER.AUTH.REFRESH.SUMMARY })
  @ApiOkResponse({
    description: SWAGGER.AUTH.REFRESH.SUCCESS,
    type: AuthResponseDto,
  })
  @ApiUnauthorizedResponse({ description: SWAGGER.AUTH.REFRESH.UNAUTHORIZED })
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<AuthResponseDto> {
    return this.authService.refresh(refreshTokenDto.refreshToken);
  }
}
