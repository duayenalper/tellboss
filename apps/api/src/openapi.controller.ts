import { Controller, Get } from '@nestjs/common';
import document from '@tellboss/contracts/openapi.json';

@Controller('openapi.json')
export class OpenApiController {
  @Get()
  document() {
    return document;
  }
}
