import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Association } from './association.entity.js';
import { AssociationsDTO } from './association.dto.js';
import { Member } from './association.member.js';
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

  /**
   * Transforme l'Association de la base en AssociationsDTO pour le client
   * (l'association doit avoir été chargée avec ses utilisateurs et ses rôles)
   */
  private toDTO(association: Association): AssociationsDTO {
    const dto = new AssociationsDTO();
    dto.id = association.id;
    dto.name = association.name;
    dto.members = (association.users ?? []).map((user) => {
      //On cherche le rôle de cet utilisateur dans cette association (il peut ne pas en avoir)
      const role = (association.roles ?? []).find((r) => r.idUser === user.id);
      const member = new Member();
      member.name = user.lastname;
      member.firstname = user.firstname;
      member.age = user.age;
      member.role = role ? role.name : null;
      return member;
    });
    return dto;
  }

  //Cherche l'association avec ses rôles (les utilisateurs sont déjà chargés tout seuls grâce à eager)
  private async findEntity(id: number): Promise<Association> {
    return this.repository.findOne({ where: { id }, relations: { roles: true } });
  }

  //Renvoie la liste de toutes les associations de la base (sous forme de DTO)
  public async getAll(): Promise<AssociationsDTO[]> {
    const associations = await this.repository.find({ relations: { roles: true } });
    return associations.map((association) => this.toDTO(association));
  }

  //Renvoie le DTO de l'association dont l'id correspond à celui demandé (undefined si elle n'existe pas)
  public async getById(id: number): Promise<AssociationsDTO> {
    const association = await this.findEntity(id);
    if (!association) return undefined;
    return this.toDTO(association);
  }

  /**
   * Crée une nouvelle association
   * Les utilisateurs doivent exister avant(on les retrouve avec leurs ids)
   */
  public async create(name: string, idUsers: number[]): Promise<AssociationsDTO> {
    const users = await this.getExistingUsers(idUsers);
    const association = this.repository.create({ name, users });
    const saved = await this.repository.save(association);
    //On relit l'association pour avoir aussi ses rôles dans le DTO
    return this.getById(saved.id);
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
  public async update(id: number, name?: string, idUsers?: number[]): Promise<AssociationsDTO> {
    //Pour modifier on n'a pas besoin des rôles
    const association = await this.repository.findOne({ where: { id } });
    if (!association) return undefined;
    if (name !== undefined) association.name = name;
    if (idUsers !== undefined) association.users = await this.getExistingUsers(idUsers);
    await this.repository.save(association);
    //On relit l'association pour renvoyer un DTO à jour
    return this.getById(id);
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
    const association = await this.findEntity(id);
    if (!association) return undefined;
    return association.users;
  }
}