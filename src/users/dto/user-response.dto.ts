import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../schemas/user.schema';
import { SWAGGER } from '../../common/constants';

export class UserResponseDto {
  @ApiProperty({
    example: SWAGGER.EXAMPLES.OBJECT_ID,
    description: SWAGGER.FIELDS.USER_ID,
  })
  id: string;

  @ApiProperty({
    example: SWAGGER.EXAMPLES.EMAIL,
    description: SWAGGER.FIELDS.EMAIL,
  })
  email: string;

  @ApiProperty({
    example: 'user',
    enum: UserRole,
    description: SWAGGER.FIELDS.USER_ROLE,
  })
  role: UserRole;

  @ApiProperty({
    example: SWAGGER.EXAMPLES.DATE,
    description: SWAGGER.FIELDS.CREATED_AT,
  })
  createdAt: Date;
}
