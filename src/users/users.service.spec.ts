import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, HttpException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';
import { repositoryMockFactory } from '../../test/repository.mock.js';
import { RolesService } from '../roles/roles.service.js';

describe('UsersService', () => {
  let service: UsersService;
  let repository: ReturnType<typeof repositoryMockFactory>;
  let rolesService: { getByUser: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useFactory: repositoryMockFactory },
        //Faux RolesService
        { provide: RolesService, useValue: { getByUser: vi.fn() } },
      ],
    }).compile();
    service = module.get<UsersService>(UsersService);
    repository = module.get(getRepositoryToken(User));
    rolesService = module.get(RolesService);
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

  describe('getRoles', () => {
      it('should return the roles of an existing user', async () => {
        const roles = [{ idUser: 1, idAssociation: 2, name: 'President' }];
        repository.findOne.mockResolvedValue({ id: 1 });
        rolesService.getByUser.mockResolvedValue(roles);

        await expect(service.getRoles(1)).resolves.toBe(roles);
      });

      it('should throw a 404 when the user does not exist', async () => {
        repository.findOne.mockResolvedValue(null);

        await expect(service.getRoles(99)).rejects.toThrow(HttpException);
        expect(rolesService.getByUser).not.toHaveBeenCalled();
      });
    });
});

