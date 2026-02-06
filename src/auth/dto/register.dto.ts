import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';
import { SWAGGER, VALIDATION_MESSAGES } from '../../common/constants';

export class RegisterDto {
  @ApiProperty({
    example: SWAGGER.EXAMPLES.EMAIL,
    description: SWAGGER.FIELDS.EMAIL,
  })
  @IsEmail({}, { message: VALIDATION_MESSAGES.INVALID_EMAIL })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: SWAGGER.EXAMPLES.PASSWORD,
    description: SWAGGER.FIELDS.PASSWORD_DESC,
    minLength: 8,
  })
  @IsString()
  @MinLength(8, { message: VALIDATION_MESSAGES.PASSWORD_MIN_LENGTH })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/, {
    message: VALIDATION_MESSAGES.PASSWORD_REQUIREMENTS,
  })
  password: string;
}
