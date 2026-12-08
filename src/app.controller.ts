import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    this.appService.increaseCounter();
    return `this is the counter: ${this.appService.getCounter()} ${this.appService.getHello()}`;
  }
}
