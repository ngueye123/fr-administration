import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it } from 'vitest';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';
import { repositoryMockFactory } from '../../test/repository.mock.js';

describe('UsersService', () => {
  let service: UsersService;

  //Même principe que pour le contrôleur -> on donne un faux repository à la place de la base
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useFactory: repositoryMockFactory },
      ],
    }).compile();
    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});