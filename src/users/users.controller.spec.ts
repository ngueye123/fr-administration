import { HttpException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { User } from './user.entity.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { repositoryMockFactory } from '../../test/repository.mock.js';

//Regrouper tous les tests du contrôleur des utilisateurs
describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  //On fabrique un mini-module NestJS de test avant chaque test avec le contrôleur, le vrai service, et le faux repository
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        UsersService,
        //On donne le faux repository quand le service le demande
        { provide: getRepositoryToken(User), useFactory: repositoryMockFactory },
      ],
    }).compile();

    //On récupère le service et le contrôleur créés par NestJS pour les utiliser dans les tests
    service = module.get<UsersService>(UsersService);
    controller = module.get<UsersController>(UsersController);
  });

  //Test de base (le contrôleur a bien été créé)
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAll', () => {
    //Le contrôleur doit renvoyer exactement ce que le service lui donne
    it('should return an array of users', async () => {
      //La valeur attendue (l'"oracle" du test)
      const expected = [{ id: 0, firstname: 'John', lastname: 'Doe', age: 23 }] as User[];
      //On force le service à renvoyer cette valeur sans toucher à la base
      vi.spyOn(service, 'getAll').mockResolvedValue(expected);
      //On appelle le contrôleur et on compare avec la valeur attendue
      expect(await controller.getAll()).toBe(expected);
    });
  });

  describe('getById', () => {
    //Cas normal (l'utilisateur existe)
    it('should return the user with the provided id', async () => {
      const expected = { id: 0, firstname: 'John', lastname: 'Doe', age: 23 } as User;
      vi.spyOn(service, 'getById').mockResolvedValue(expected);
      expect(await controller.getById({ id: '0' })).toBe(expected);//L'id arrive en texte ('0') car il vient de l'URL
    });

    //Cas d'erreur (l'utilisateur n'existe pas du coup le contrôleur doit lancer une 404)
    it('should throw a 404 when the user does not exist', async () => {
      //Le service ne trouve personne
      vi.spyOn(service, 'getById').mockResolvedValue(undefined);
      await expect(controller.getById({ id: '99' })).rejects.toThrow(HttpException);//vérifie que l'appel échoue avec une HttpException
    });
  });
});