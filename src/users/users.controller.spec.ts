import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

describe('UsersController', () => {
  let controller: UsersController;
  let service: {
    getAll: ReturnType<typeof vi.fn>;
    getByid: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    service = {
      getAll: vi.fn(),
      getByid: vi.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: service }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns all users from the service', async () => {
    const expected = [{ id: 1, firstname: 'John', lastname: 'Doe', age: 23 }];
    service.getAll.mockResolvedValue(expected);

    await expect(controller.getAll()).resolves.toBe(expected);
  });

  it('gets a user by numeric id', async () => {
    const expected = { id: 1, firstname: 'John', lastname: 'Doe', age: 23 };
    service.getByid.mockResolvedValue(expected);

    await expect(controller.getById({ id: '1' })).resolves.toBe(expected);
    expect(service.getByid).toHaveBeenCalledWith(1);
  });
});
