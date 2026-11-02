import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { User } from './user.entity.js';

@Injectable()
export class UsersService {
  //NestJS injecte le Repository de User
  constructor(
    @InjectRepository(User)
    private repository: Repository<User>,
  ) {}

  //Renvoie la liste de tous les utilisateurs de la base
  public async getAll(): Promise<User[]> {
    return this.repository.find();
  }

  /**
   * Renvoie l'utilisateur dont l'id correspond à celui demandé
   * findOne() renvoie le premier résultat qui vérifie la condition where
   */
  public async getById(id: number): Promise<User> {
    return this.repository.findOne({ where: { id } });
  }

  /**
   * Renvoie plusieurs utilisateurs d'un coup à partir d'une liste d'ids
   */
  public async getByIds(ids: number[]): Promise<User[]> {
    return this.repository.findBy({ id: In(ids) });
  }

  /**
   * Crée un nouvel utilisateur
   * C'est la base qui choisit l'id (AUTO-INCRÉMENTATION)
   */
  public async create(lastname: string, firstname: string, age: number): Promise<User> {
    const user = this.repository.create({ lastname, firstname, age });
    return this.repository.save(user);
  }

  /**
   * Modifie un utilisateur existant en changeant que les champs envoyés
   */
  public async update(id: number, lastname?: string, firstname?: string, age?: number): Promise<User> {
    const user = await this.getById(id);
    if (!user) return undefined;
    if (lastname !== undefined) user.lastname = lastname;
    if (firstname !== undefined) user.firstname = firstname;
    if (age !== undefined) user.age = age;
    return this.repository.save(user);
  }

  /**
   * Supprime l'utilisateur dont l'id est donné
   */
  public async delete(id: number): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected > 0;
  }
}