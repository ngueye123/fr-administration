import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Association } from '../associations/association.entity.js';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { repositoryMockFactory } from '../../test/repository.mock.js';
import { Minute } from './minute.entity.js';
import { MinutesService } from './minutes.service.js';

describe('MinutesService', () => {
  let service: MinutesService;
  let minuteRepository: ReturnType<typeof repositoryMockFactory>;
  let associationsRepository: ReturnType<typeof repositoryMockFactory>;
  let usersService: { getByIds: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MinutesService,
        { provide: getRepositoryToken(Minute), useFactory: repositoryMockFactory },
        { provide: getRepositoryToken(Association), useFactory: repositoryMockFactory },
        { provide: UsersService, useValue: { getByIds: vi.fn() } },
      ],
    }).compile();

    service = module.get<MinutesService>(MinutesService);
    minuteRepository = module.get(getRepositoryToken(Minute));
    associationsRepository = module.get(getRepositoryToken(Association));
    usersService = module.get(UsersService);
  });

  it('creates a minute with its association and member voters', async () => {
    const user = { id: 1 } as User;
    const association = { id: 2, users: [user] } as Association;
    const minute = { id: 3, content: 'Minutes', voters: [user], association } as Minute;
    associationsRepository.findOne.mockResolvedValue(association);
    usersService.getByIds.mockResolvedValue([user]);
    minuteRepository.create.mockReturnValue(minute);
    minuteRepository.save.mockResolvedValue(minute);

    await expect(service.create('Minutes', [1], '12/12/2021', 2)).resolves.toBe(minute);
    expect(minuteRepository.create).toHaveBeenCalledWith({
      content: 'Minutes',
      voters: [user],
      date: '12/12/2021',
      association,
    });
  });

  it('rejects a voter who is not a member of the association', async () => {
    const association = { id: 2, users: [] } as Association;
    associationsRepository.findOne.mockResolvedValue(association);
    usersService.getByIds.mockResolvedValue([{ id: 1 }]);

    await expect(service.create('Minutes', [1], '12/12/2021', 2)).rejects.toThrow(
      BadRequestException,
    );
    expect(minuteRepository.save).not.toHaveBeenCalled();
  });

  it('rejects creation for an unknown association', async () => {
    associationsRepository.findOne.mockResolvedValue(null);

    await expect(service.create('Minutes', [], '12/12/2021', 99)).rejects.toThrow(
      NotFoundException,
    );
    expect(usersService.getByIds).not.toHaveBeenCalled();
  });

  it('validates existing voters when an association is changed', async () => {
    const user = { id: 1 } as User;
    const minute = {
      id: 3,
      content: 'Minutes',
      date: '12/12/2021',
      voters: [user],
      association: { id: 2, users: [user] },
    } as Minute;
    minuteRepository.findOne.mockResolvedValue(minute);
    associationsRepository.findOne.mockResolvedValue({ id: 4, users: [] });
    usersService.getByIds.mockResolvedValue([user]);

    await expect(service.update(3, undefined, undefined, undefined, 4)).rejects.toThrow(
      BadRequestException,
    );
  });
});
