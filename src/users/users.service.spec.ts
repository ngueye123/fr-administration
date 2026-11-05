import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';
import { repositoryMockFactory } from '../../test/repository.mock.js';

describe('UsersService', () => {
  let service: UsersService;
  let repository: ReturnType<typeof repositoryMockFactory>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useFactory: repositoryMockFactory },
      ],
    }).compile();
    service = module.get<UsersService>(UsersService);
    repository = module.get(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return an empty list without querying when no ids are provided', async () => {
    await expect(service.getByIds([])).resolves.toEqual([]);
    expect(repository.findBy).not.toHaveBeenCalled();
  });

  it('should reject a malformed list of user ids', async () => {
    await expect(service.getByIds(undefined as never)).rejects.toThrow(BadRequestException);
  });
});
