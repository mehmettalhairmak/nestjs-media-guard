import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { SWAGGER } from '../../common/constants';

export class RefreshTokenDto {
  @ApiProperty({
    example: SWAGGER.EXAMPLES.JWT_TOKEN,
    description: SWAGGER.FIELDS.REFRESH_TOKEN_DESC,
  })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}
