import { Injectable } from '@nestjs/common';
import { Association } from './association.entity.js';
import { UsersService } from '../users/users.service.js';
import { User } from '../users/user.entity.js';

@Injectable()
export class AssociationsService {
  //un simple tableau en mémoire (remplacement temporaire de la BDD)
  private associations: Association[] = [new Association(0, [0], 'ISATI')];

  //NestJS injecte automatiquement UsersService (on en a besoin pour retrouver les membres)
  constructor(private usersService: UsersService) {}

  //Renvoie la liste de toutes les associations
  public getAll(): Association[] {
    return this.associations;
  }

  /**
   *Renvoie l'association dont l'id correspond à celui demandé
   *find() renvoie le premier élément qui vérifie la condition
   */
  public getById(id: number): Association {
    return this.associations.find((a) => a.id === id);
  }

  /**
   * Crée une nouvelle association
   * C'est le serveur qui choisit l'id (AUTO-INCRÉMENTATION)
   * idUsers contient les ids des membres
   */
  public create(name: string, idUsers: number[]): Association {
    const newId = this.associations.length > 0 ? Math.max(...this.associations.map((a) => a.id)) + 1 : 0; // le plus grand id existant + 1 ou 0
    const association = new Association(newId, idUsers, name);
    this.associations.push(association);
    return association;
  }

  /**
   * Modifie une association existante en changeant que les champs envoyés
   */
  public update(id: number, name?: string, idUsers?: number[]): Association {
    const association = this.getById(id);
    if (!association) return undefined;
    if (name !== undefined) association.name = name;
    if (idUsers !== undefined) association.idUsers = idUsers;
    return association;
  }

  /**
   * Supprime l'association en cherchant sa position dans le tableau
   */
  public delete(id: number): boolean {
    const index = this.associations.findIndex((a) => a.id === id);
    if (index === -1) return false;
    this.associations.splice(index, 1);
    return true;
  }

  /**
   * Renvoie les membres d'une association
   * map() transforme chaque id en utilisateur en le demandant à UsersService
   * filter() retire les ids qui ne correspondent à aucun utilisateur
   */
  public getMembers(id: number): User[] {
    const association = this.getById(id);
    if (!association) return undefined;
    return association.idUsers.map((idUser) => this.usersService.getById(idUser)).filter((u) => u !== undefined);
  }
}