import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsMongoId, IsNotEmpty } from 'class-validator';
import { SWAGGER, VALIDATION_MESSAGES } from '../../common/constants';

export enum PermissionAction {
  ADD = 'add',
  REMOVE = 'remove',
}

export class PermissionDto {
  @ApiProperty({
    example: SWAGGER.EXAMPLES.OBJECT_ID,
    description: SWAGGER.FIELDS.PERMISSION_USER_ID,
  })
  @IsMongoId({ message: VALIDATION_MESSAGES.INVALID_USER_ID })
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    example: 'add',
    enum: PermissionAction,
    description: SWAGGER.FIELDS.PERMISSION_ACTION,
  })
  @IsEnum(PermissionAction, { message: VALIDATION_MESSAGES.INVALID_ACTION })
  @IsNotEmpty()
  action: PermissionAction;
}

export class PermissionResponseDto {
  @ApiProperty({
    example: [SWAGGER.EXAMPLES.OBJECT_ID],
    description: SWAGGER.FIELDS.ALLOWED_USER_IDS,
  })
  allowedUserIds: string[];
}
