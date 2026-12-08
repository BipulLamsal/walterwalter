import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './users.controller.js';
import { UserService } from './users.service.js';

describe('UserController', () => {
  let controller: UserController;
  const userService = { addName: vi.fn(), getAll: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: userService }],
    }).compile();

    controller = module.get(UserController);
  });

  describe('create', () => {
    it('passes the name to UserService.addName', () => {
      controller.create({ name: 'Ram' });

      expect(userService.addName).toHaveBeenCalledTimes(1);
      expect(userService.addName).toHaveBeenCalledWith('Ram');
    });

    it('returns a confirmation message', () => {
      expect(controller.create({ name: 'Ram' })).toEqual({
        message: 'name added',
      });
    });
  });

  describe('findAll', () => {
    it('returns the list from UserService.getAll', () => {
      const list = [{ name: 'Ram', count: 2 }];
      userService.getAll.mockReturnValue(list);

      expect(controller.findAll()).toEqual(list);
    });
  });
});
