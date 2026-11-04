import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it } from 'vitest';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { Association } from './association.entity.js';
import { AssociationsService } from './associations.service.js';
import { repositoryMockFactory } from '../../test/repository.mock.js';

//Regrouper tous les tests du service des associations
describe('AssociationsService', () => {
  let service: AssociationsService;
  let repository: ReturnType<typeof repositoryMockFactory>;

  //On fabrique un mini-module NestJS de test avant chaque test avec le vrai service, le faux repository et un faux UsersService
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssociationsService,
        //On donne le faux repository quand le service le demande
        { provide: getRepositoryToken(Association), useFactory: repositoryMockFactory },
        //Faux UsersService (ces tests n'en ont pas besoin, il suffit qu'il existe pour que NestJS puisse créer le service)
        { provide: UsersService, useValue: {} },
      ],
    }).compile();

    //On récupère le service créé par NestJS pour l'utiliser dans les tests
    service = module.get<AssociationsService>(AssociationsService);
    //On récupère aussi le faux repository pour choisir ce qu'il renvoie dans chaque test
    repository = module.get(getRepositoryToken(Association));
  });

  //Test de base (le service a bien été créé)
  it('should be defined', () => {
    expect(service).toBeDefined();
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
});