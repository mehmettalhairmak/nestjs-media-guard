import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { SWAGGER, VALIDATION_MESSAGES } from '../../common/constants';

export class LoginDto {
  @ApiProperty({
    example: SWAGGER.EXAMPLES.EMAIL,
    description: SWAGGER.FIELDS.EMAIL,
  })
  @IsEmail({}, { message: VALIDATION_MESSAGES.INVALID_EMAIL })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: SWAGGER.EXAMPLES.PASSWORD,
    description: SWAGGER.FIELDS.PASSWORD,
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
