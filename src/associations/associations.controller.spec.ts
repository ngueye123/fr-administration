import { HttpException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { Association } from './association.entity.js';
import { AssociationsController } from './associations.controller.js';
import { AssociationsService } from './associations.service.js';
import { repositoryMockFactory } from '../../test/repository.mock.js';
import { AssociationsDTO } from './association.dto.js';
import { Minute } from '../minutes/minute.entity.js';

//Regrouper tous les tests du contrôleur des associations
describe('AssociationsController', () => {
  let controller: AssociationsController;
  let service: AssociationsService;

  //On fabrique un mini-module NestJS de test avant chaque test avec le contrôleur, le vrai service, et les faux repository et UsersService
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssociationsController],
      providers: [
        AssociationsService,
        //On donne le faux repository quand le service le demande
        { provide: getRepositoryToken(Association), useFactory: repositoryMockFactory },
        //Faux repository des procès-verbaux
        { provide: getRepositoryToken(Minute), useFactory: repositoryMockFactory },
        //Faux UsersService (ces tests n'en ont pas besoin, il suffit qu'il existe pour que NestJS puisse créer le service)
        { provide: UsersService, useValue: {} },
      ],
    }).compile();

    //On récupère le service et le contrôleur créés par NestJS pour les utiliser dans les tests
    service = module.get<AssociationsService>(AssociationsService);
    controller = module.get<AssociationsController>(AssociationsController);
  });

  //Test de base (le contrôleur a bien été créé)
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAll', () => {
    //Le contrôleur doit renvoyer exactement ce que le service lui donne
    it('should return an array of associations', async () => {
      //La valeur attendue (l'"oracle" du test)
      const expected = [{ id: 1, name: 'Club de lecture', members: [] }] as AssociationsDTO[];
      //On force le service à renvoyer cette valeur sans toucher à la base
      vi.spyOn(service, 'getAll').mockResolvedValue(expected);
      //On appelle le contrôleur et on compare avec la valeur attendue
      expect(await controller.getAll()).toBe(expected);
    });
  });

  describe('getById', () => {
    //Cas normal (l'association existe)
    it('should return the association with the provided id', async () => {
      const expected = { id: 1, name: 'Club de lecture', members: [] } as AssociationsDTO;
      vi.spyOn(service, 'getById').mockResolvedValue(expected);
      expect(await controller.getById({ id: '1' })).toBe(expected);//L'id arrive en texte ('1') car il vient de l'URL
    });

    //Cas d'erreur (l'association n'existe pas du coup le contrôleur doit lancer une 404)
    it('should throw a 404 when the association does not exist', async () => {
      //Le service ne trouve rien
      vi.spyOn(service, 'getById').mockResolvedValue(undefined);
      await expect(controller.getById({ id: '99' })).rejects.toThrow(HttpException);//vérifie que l'appel échoue avec une HttpException
    });
  });

  describe('getMembers', () => {
    //Cas normal (l'association existe, on récupère ses membres)
    it('should return the members of the association', async () => {
      const expected = [{ id: 1, firstname: 'John', lastname: 'Doe', age: 23 }] as User[];
      vi.spyOn(service, 'getMembers').mockResolvedValue(expected);
      expect(await controller.getMembers({ id: '1' })).toBe(expected);
    });

    //Cas d'erreur (l'association n'existe pas du coup le contrôleur doit lancer une 404)
    it('should throw a 404 when the association does not exist', async () => {
      //Le service ne trouve rien
      vi.spyOn(service, 'getMembers').mockResolvedValue(undefined);
      await expect(controller.getMembers({ id: '99' })).rejects.toThrow(HttpException);
    });
  });
});