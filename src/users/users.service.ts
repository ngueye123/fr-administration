import { BadRequestException, HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { In, Repository } from 'typeorm';
import { User } from './user.entity.js';
import { RolesService } from '../roles/roles.service.js';
import { Role } from '../roles/role.entity.js';

@Injectable()
export class UsersService {
  // NestJS injecte le Repository utilisé pour lire et écrire les utilisateurs et le service des rôles.
  constructor(
    @InjectRepository(User)
    private repository: Repository<User>,
    private rolesService: RolesService,
  ) {}

  // Renvoie tous les utilisateurs enregistrés en base.
  public async getAll(): Promise<User[]> {
    return this.repository.find();
  }

  // Alias conservé pour les appels existants qui utilisent ce nom.
  public async getUsers(): Promise<User[]> {
    return this.getAll();
  }

  // Recherche un utilisateur par son identifiant sans déclencher d'erreur s'il est absent.
  public async getById(id: number): Promise<User> {
    return this.repository.findOne({ where: { id } });
  }

  // Variante utilisée par le contrôleur : une absence devient une réponse HTTP 404.
  public async getByid(id: number): Promise<User> {
    const user = await this.getById(id);
    if (!user) {
      throw new HttpException(`Utilisateur ${id} introuvable`, 404);
    }
    return user;
  }

  // Recherche plusieurs utilisateurs en une seule requête notamment pour les relations.
  public async getByIds(ids: number[]): Promise<User[]> {
    if (!Array.isArray(ids) || !ids.every(Number.isInteger)) {
      throw new BadRequestException('La liste des identifiants utilisateurs doit être un tableau de nombres entiers.');
    }
    // Une liste vide ne nécessite pas de requête à la base de données.
    if (ids.length === 0) return [];
    return this.repository.findBy({ id: In(ids) });
  }

  // Renvoie les rôles d'un utilisateur(404 si l'utilisateur n'existe pas)
  public async getRoles(id: number): Promise<Role[]> {
    await this.getByid(id);
    return this.rolesService.getByUser(id);
  }

  // Crée l'utilisateur en chiffrant son mot de passe avant de le stocker.
  public async create(
    lastname: string,
    firstname: string,
    age: number,
    password?: string,
  ): Promise<User> {
    // Le mot de passe reste facultatif, mais n'est jamais enregistré en clair.
    const hashedPassword = password ? await bcrypt.hash(password, 10) : null;
    const user = this.repository.create({ lastname, firstname, age, password: hashedPassword });
    return this.repository.save(user);
  }

  // Met à jour seulement les champs fournis et laisse les autres inchangés.
  public async update(
    id: number,
    lastname?: string,
    firstname?: string,
    age?: number,
    password?: string,
  ): Promise<User> {
    const user = await this.getById(id);
    if (!user) {
      throw new HttpException(`Utilisateur ${id} introuvable`, 404);
    }
    if (lastname !== undefined) user.lastname = lastname;
    if (firstname !== undefined) user.firstname = firstname;
    if (age !== undefined) user.age = age;
    // Le mot de passe est à nouveau chiffré s'il est modifié.
    if (password !== undefined) user.password = await bcrypt.hash(password, 10);
    return this.repository.save(user);
  }

  // Supprime l'utilisateur et indique si une ligne a effectivement été supprimée.
  public async delete(id: number): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
