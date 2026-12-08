import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('returns the counter with "Hello World!"', () => {
      expect(appController.getHello()).toBe('this is the counter: 1 Hello World!');
    });

    it('increases the counter on every call', () => {
      appController.getHello();

      expect(appController.getHello()).toBe('this is the counter: 2 Hello World!');
    });
  });
});
