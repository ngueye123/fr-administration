import { Injectable } from '@nestjs/common';
import { User } from './user.entity.js';

@Injectable()
export class UsersService {
  //un simple tableau en mémoire (remplacement temporaire de la BDD)
  private users: User[] = [new User(0, 'Doe', 'John', 21)];

  //Renvoie la liste de tous les utilisateurs
  public getAll(): User[] {
    return this.users;
  }

  /**
   *Renvoie l'utilisateur dont l'id correspond à celui demandé
   *find() renvoie le premier élément qui vérifie la condition
   */
  public getById(id: number): User {
    return this.users.find((u) => u.id === id);
  }

  /**
   * Crée un nouvel utilisateur
   * C'est le serveur qui choisit l'id (AUTO-INCRÉMENTATION)
   */
  public create(lastname: string, firstname: string, age: number): User {
    const newId = this.users.length > 0 ? Math.max(...this.users.map((u) => u.id)) + 1 : 0; // le plus grand id existant + 1 ou 0 : '...' pour séparer les valeurs du tableau renvoyé par map()
    const user = new User(newId, lastname, firstname, age);
    this.users.push(user);
    return user;
  }

  /**
   * Modifie un utilisateur existant en changeant que les champs envoyés
   * Renvoie undefined si l'utilisateur n'existe pas (le contrôleur répondra alors 404)
   */
  public update(id: number, lastname?: string, firstname?: string, age?: number): User {
    const user = this.getById(id);
    if (!user) return undefined;
    if (lastname !== undefined) user.lastname = lastname;
    if (firstname !== undefined) user.firstname = firstname;
    if (age !== undefined) user.age = age;
    return user;
  }

  /**
   * Supprime l'utilisateur en cherchant sa position dans le tableau
   */
  public delete(id: number): boolean {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) return false;
    this.users.splice(index, 1);
    return true;
  }
}