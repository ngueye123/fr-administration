import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { Association } from './association.entity.js';
import { AssociationsService } from './associations.service.js';
import { repositoryMockFactory } from '../../test/repository.mock.js';
import { Minute } from '../minutes/minute.entity.js';

//Regrouper tous les tests du service des associations
describe('AssociationsService', () => {
  let service: AssociationsService;
  let repository: ReturnType<typeof repositoryMockFactory>;
  let usersService: { getByIds: ReturnType<typeof vi.fn> };
  let minutesRepository: ReturnType<typeof repositoryMockFactory>;

  //On fabrique un mini-module NestJS de test avant chaque test avec le vrai service, le faux repository et un faux UsersService
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssociationsService,
        //On donne le faux repository quand le service le demande
        { provide: getRepositoryToken(Association), useFactory: repositoryMockFactory },
        //Faux repository des procès-verbaux
        { provide: getRepositoryToken(Minute), useFactory: repositoryMockFactory },
        //Faux UsersService (ces tests n'en ont pas besoin, il suffit qu'il existe pour que NestJS puisse créer le service)
        { provide: UsersService, useValue: { getByIds: vi.fn() } },
      ],
    }).compile();

    //On récupère le service créé par NestJS pour l'utiliser dans les tests
    service = module.get<AssociationsService>(AssociationsService);
    //On récupère aussi le faux repository pour choisir ce qu'il renvoie dans chaque test
    repository = module.get(getRepositoryToken(Association));
    usersService = module.get(UsersService);
    minutesRepository = module.get(getRepositoryToken(Minute));
  });

  //Test de base (le service a bien été créé)
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

    describe('create', () => {
    it('should create an association when all users exist', async () => {
      const users = [{ id: 1 }] as User[];
      const association = { id: 1, name: 'Club', users } as Association;
      usersService.getByIds.mockResolvedValue(users);
      repository.create.mockReturnValue(association);
      repository.save.mockResolvedValue(association);
      //Après la sauvegarde, le service relit l'association avec ses utilisateurs et ses rôles
      repository.findOne.mockResolvedValue({
        id: 1,
        name: 'Club',
        users: [{ id: 1, lastname: 'Doe', firstname: 'John', age: 23 }],
        roles: [{ idUser: 1, idAssociation: 1, name: 'President' }],
      });

      const dto = await service.create('Club', [1]);

      expect(repository.save).toHaveBeenCalledWith(association);
      //Le résultat est un DTO : lastname devient "name" et le rôle est retrouvé
      expect(dto).toEqual({
        id: 1,
        name: 'Club',
        members: [{ name: 'Doe', firstname: 'John', age: 23, role: 'President' }],
      });
    });

    it('should reject creation when a requested user does not exist', async () => {
      usersService.getByIds.mockResolvedValue([]);

      await expect(service.create('Club', [99])).rejects.toThrow(
        new BadRequestException('utilisateur inéxistant'),
      );
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe('getById', () => {
    //Un membre sans rôle doit avoir role = null
    it('should give a null role to a member without role', async () => {
      repository.findOne.mockResolvedValue({
        id: 1,
        name: 'Club',
        users: [{ id: 2, lastname: 'Durand', firstname: 'Bob', age: 25 }],
        roles: [],
      });
      const dto = await service.getById(1);
      expect(dto.members[0].role).toBeNull();
    });

    it('should return undefined when the association does not exist', async () => {
      repository.findOne.mockResolvedValue(null);
      expect(await service.getById(99)).toBeUndefined();
    });
  });

  describe('getMembers', () => {
    //Cas normal (l'association existe, le service doit renvoyer ses membres)
    it('should return the users of the association', async () => {
      //La valeur attendue (l'"oracle" du test)
      const users = [{ id: 1, firstname: 'John', lastname: 'Doe', age: 23 }] as User[];
      //On force le faux repository à renvoyer une association qui contient ces utilisateurs
      repository.findOne.mockResolvedValue({ id: 1, name: 'Club', users });
      //On appelle le service et on compare avec la valeur attendue
      expect(await service.getMembers(1)).toBe(users);
    });

    //Cas d'erreur (l'association n'existe pas du coup le service doit renvoyer undefined)
    it('should return undefined when the association does not exist', async () => {
      //Le faux repository ne trouve rien (null)
      repository.findOne.mockResolvedValue(null);
      expect(await service.getMembers(99)).toBeUndefined();//Le contrôleur transformera ce undefined en erreur 404
    });
  });

  describe('getMinutes', () => {
    it('should sort by date DESC by default', async () => {
      repository.findOne.mockResolvedValue({ id: 1, name: 'Club' });
      minutesRepository.find.mockResolvedValue([]);
      await service.getMinutes(1);
      expect(minutesRepository.find).toHaveBeenCalledWith({
        where: { association: { id: 1 } },
        order: { date: 'DESC' },
      });
    });

    it('should use the sort and the order given', async () => {
      repository.findOne.mockResolvedValue({ id: 1, name: 'Club' });
      minutesRepository.find.mockResolvedValue([]);
      await service.getMinutes(1, 'id', 'asc');
      expect(minutesRepository.find).toHaveBeenCalledWith({
        where: { association: { id: 1 } },
        order: { id: 'ASC' },
      });
    });

    it('should return undefined when the association does not exist', async () => {
      repository.findOne.mockResolvedValue(null);
      expect(await service.getMinutes(99)).toBeUndefined();
      expect(minutesRepository.find).not.toHaveBeenCalled();
    });
  });
});