import { ApiProperty } from '@nestjs/swagger';
import { SWAGGER } from '../../common/constants';

export class AuthResponseDto {
  @ApiProperty({
    example: SWAGGER.EXAMPLES.JWT_TOKEN,
    description: SWAGGER.FIELDS.ACCESS_TOKEN,
  })
  accessToken: string;

  @ApiProperty({
    example: SWAGGER.EXAMPLES.JWT_TOKEN,
    description: SWAGGER.FIELDS.REFRESH_TOKEN,
  })
  refreshToken: string;
}
