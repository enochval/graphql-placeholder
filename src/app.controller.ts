import { Controller, Get, Render } from '@nestjs/common';
import { AppService } from './app.service';
import * as client from 'prom-client';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Render('index')
  root() {
    return { message: this.appService.getHello() }
  }

  @Get('guide')
  @Render('guide')
  guide() {
    return { message: this.appService.getHello() }
  }

  @Get('metrics')
  getMetrics() {
    return client.register.metrics();
  }
}
