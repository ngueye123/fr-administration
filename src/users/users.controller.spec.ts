import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { User } from './user.entity.js';
import { vi } from 'vitest';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: {
        getUsers: vi.fn(),
        getByid: vi.fn(),
      } }],
    }).compile();

    service = module.get<UsersService>(UsersService);
    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAll', () => {
    it('should return an array of users', async () => {
      const expected = Promise.all([{
        id: 0,
        firstname: 'John',
        lastname: 'Doe',
        age: 23,
        password:'ndiaga123'
      }]);
      vi.spyOn(service, 'getUsers').mockImplementation(() => expected);
      expect(await controller.getAll()).toBe(await expected);
    });
  });

  describe('getById', () => {
    it('should return the user matching the provided id', async () => {
      const expected: User[] = await Promise.all([{
        id: 0,
        firstname: 'John',
        lastname: 'Doe',
        age: 23,
        password:'ndiaga123'
      }]);
      vi.spyOn(service, 'getByid').mockImplementation(id => {
        return Promise.resolve(expected.find(user => user.id === id)!);
      });
      expect(await controller.getById({ id: 0 })).toBe(expected[0]);
    });
  });
});
