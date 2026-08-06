import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AppService } from './app.service';
import { AppResponse } from './core/data/dto/api-response.dto';
import { Public } from './core/decorators/public.decorator';
import { ApiAppResponse } from './core/decorators/api-app-response.decorator';

@ApiTags('App')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get root hello message' })
  @ApiAppResponse({ type: String })
  getHello() {
    return AppResponse.success(this.appService.getHello());
  }
}
