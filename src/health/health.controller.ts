import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { SWAGGER } from '../common/constants';

class HealthCheckResponseDto {
  status: string;
  timestamp: string;
}

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Public()
  @Get()
  @ApiOperation({ summary: SWAGGER.HEALTH.SUMMARY })
  @ApiOkResponse({
    description: SWAGGER.HEALTH.SUCCESS,
    type: HealthCheckResponseDto,
  })
  check(): HealthCheckResponseDto {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
