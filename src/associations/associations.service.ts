import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Association } from './association.entity.js';
import { UsersService } from '../users/users.service.js';
import { User } from '../users/user.entity.js';

@Injectable()
export class AssociationsService {
  //NestJS injecte: le Repository d'Association && UsersService
  constructor(
    @InjectRepository(Association)
    private repository: Repository<Association>,
    private usersService: UsersService,
  ) {}

  //Renvoie la liste de toutes les associations de la base
  public async getAll(): Promise<Association[]> {
    return this.repository.find();
  }

  /**
   * Renvoie l'association dont l'id correspond à celui demandé
   * findOne() renvoie le premier résultat qui vérifie la condition where
   */
  public async getById(id: number): Promise<Association> {
    return this.repository.findOne({ where: { id } });
  }

  /**
   * Crée une nouvelle association
   * Les utilisateurs doivent exister avant(on les retrouve avec leurs ids)
   */
  public async create(name: string, idUsers: number[]): Promise<Association> {
    const users = await this.getExistingUsers(idUsers);
    const association = this.repository.create({ name, users });
    return this.repository.save(association);
  }

  private async getExistingUsers(idUsers: number[]): Promise<User[]> {
    const users = await this.usersService.getByIds(idUsers);
    if (new Set(users.map((user) => user.id)).size !== new Set(idUsers).size) {
      throw new BadRequestException('utilisateur inéxistant');
    }
    return users;
  }

  /**
   * Modifie une association existante en changeant que les champs envoyés
   * Si idUsers est envoyé on remplace toute la liste des membres
   */
  public async update(id: number, name?: string, idUsers?: number[]): Promise<Association> {
    const association = await this.getById(id);
    if (!association) return undefined;
    if (name !== undefined) association.name = name;
    if (idUsers !== undefined) association.users = await this.getExistingUsers(idUsers);
    return this.repository.save(association);
  }

  /**
   * Supprime l'association dont l'id est donné
   */
  public async delete(id: number): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected > 0;
  }

  /**
   * Renvoie les membres d'une association
   */
  public async getMembers(id: number): Promise<User[]> {
    const association = await this.getById(id);
    if (!association) return undefined;
    return association.users;
  }
}