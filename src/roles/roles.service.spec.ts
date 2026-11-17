import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it } from 'vitest';
import { Association } from '../associations/association.entity.js';
import { User } from '../users/user.entity.js';
import { repositoryMockFactory } from '../../test/repository.mock.js';
import { Role } from './role.entity.js';
import { RolesService } from './roles.service.js';

describe('RolesService', () => {
  let service: RolesService;
  let roleRepository: ReturnType<typeof repositoryMockFactory>;
  let usersRepository: ReturnType<typeof repositoryMockFactory>;
  let associationsRepository: ReturnType<typeof repositoryMockFactory>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesService,
        { provide: getRepositoryToken(Role), useFactory: repositoryMockFactory },
        { provide: getRepositoryToken(User), useFactory: repositoryMockFactory },
        { provide: getRepositoryToken(Association), useFactory: repositoryMockFactory },
      ],
    }).compile();

    service = module.get<RolesService>(RolesService);
    roleRepository = module.get(getRepositoryToken(Role));
    usersRepository = module.get(getRepositoryToken(User));
    associationsRepository = module.get(getRepositoryToken(Association));
  });

  it('finds a role with both parts of its composite key', async () => {
    const role = { idUser: 1, idAssociation: 2, name: 'President' } as Role;
    roleRepository.findOne.mockResolvedValue(role);

    await expect(service.getByIds(1, 2)).resolves.toBe(role);
    expect(roleRepository.findOne).toHaveBeenCalledWith({
      where: { idUser: 1, idAssociation: 2 },
    });
  });

  it('creates a role only when its user and association exist', async () => {
    usersRepository.findOne.mockResolvedValue({ id: 1 });
    associationsRepository.findOne.mockResolvedValue({ id: 2 });
    const role = { idUser: 1, idAssociation: 2, name: 'President' };
    roleRepository.create.mockReturnValue(role);
    roleRepository.save.mockResolvedValue(role);

    await expect(service.create('President', 1, 2)).resolves.toBe(role);
    expect(roleRepository.save).toHaveBeenCalledWith(role);
  });

  it('rejects invalid composite key values', async () => {
    await expect(service.create('President', Number.NaN, 2)).rejects.toThrow(
      BadRequestException,
    );
    expect(usersRepository.findOne).not.toHaveBeenCalled();
  });

  it('returns not found when updating a missing role', async () => {
    roleRepository.findOne.mockResolvedValue(null);

    await expect(service.update(1, 2, 'Treasurer')).rejects.toThrow(NotFoundException);
  });

  it('finds the roles of a user', async () => {
    const roles = [{ idUser: 1, idAssociation: 2, name: 'President' }] as Role[];
    roleRepository.find.mockResolvedValue(roles);

    await expect(service.getByUser(1)).resolves.toBe(roles);
    expect(roleRepository.find).toHaveBeenCalledWith({ where: { idUser: 1 } });
  });

  it('lists each user once, without the password', async () => {
    const user = { id: 1, lastname: 'Martin', firstname: 'Alice', age: 30, password: 'hash' };
    //Le même utilisateur est président de deux associations
    roleRepository.find.mockResolvedValue([
      { idUser: 1, idAssociation: 1, name: 'President', user },
      { idUser: 1, idAssociation: 2, name: 'President', user },
    ]);

    const users = await service.getUsersByRoleName('President');

    expect(users).toHaveLength(1);
    expect(users[0].password).toBeUndefined();
  });
});
