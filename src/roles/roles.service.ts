import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Association } from '../associations/association.entity.js';
import { User } from '../users/user.entity.js';
import { Role } from './role.entity.js';

@Injectable()
export class RolesService {
  // Les trois repositories permettent de gérer le rôle et de vérifier ses références.
  constructor(
    @InjectRepository(Role)
    private repository: Repository<Role>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Association)
    private associationsRepository: Repository<Association>,
  ) {}

  // Renvoie tous les rôles enregistrés.
  public async getAll(): Promise<Role[]> {
    return this.repository.find();
  }

  // Les deux identifiants sont nécessaires pour retrouver la clé composite.
  public async getByIds(idUser: number, idAssociation: number): Promise<Role> {
    return this.repository.findOne({ where: { idUser, idAssociation } });
  }

  // Renvoie tous les rôles d'un utilisateur(un rôle par association)
  public async getByUser(idUser: number): Promise<Role[]> {
    return this.repository.find({ where: { idUser } });
  }

  // Renvoie les utilisateurs qui ont ce rôle(dans n'importe quelle association)
  public async getUsersByRoleName(name: string): Promise<User[]> {
    const roles = await this.repository.find({ where: { name }, relations: { user: true } });
    //Un utilisateur président de 2 associations ne doit apparaître qu'une fois
    const users = new Map<number, User>();
    for (const role of roles) {
      users.set(role.user.id, { ...role.user, password: undefined });//On enlève le mot de passe chiffré avant de renvoyer l'utilisateur
    }
    return [...users.values()];
  }

  // Vérifie les deux références avant d'enregistrer un rôle.
  public async create(name: string, idUser: number, idAssociation: number): Promise<Role> {
    await this.ensureUserAndAssociationExist(idUser, idAssociation);
    const role = this.repository.create({ name, idUser, idAssociation });
    return this.repository.save(role);
  }

  // La clé du rôle étant composite, les deux identifiants sont requis pour sa modification.
  public async update(
    idUser: number,
    idAssociation: number,
    name?: string,
  ): Promise<Role> {
    const role = await this.getByIds(idUser, idAssociation);
    if (!role) {
      throw new NotFoundException(
        `Aucun rôle trouvé pour l'utilisateur ${idUser} et l'association ${idAssociation}`,
      );
    }
    if (name !== undefined) role.name = name;
    return this.repository.save(role);
  }

  // Supprime précisément le rôle associé à ce couple utilisateur-association.
  public async delete(idUser: number, idAssociation: number): Promise<boolean> {
    const result = await this.repository.delete({ idUser, idAssociation });
    return (result.affected ?? 0) > 0;
  }

  // Empêche de créer un rôle qui référencerait un utilisateur ou une association inexistants.
  private async ensureUserAndAssociationExist(
    idUser: number,
    idAssociation: number,
  ): Promise<void> {
    if (!Number.isInteger(idUser) || !Number.isInteger(idAssociation)) {
      throw new BadRequestException('Les identifiants doivent être des nombres entiers.');
    }
    const [user, association] = await Promise.all([
      this.usersRepository.findOne({ where: { id: idUser } }),
      this.associationsRepository.findOne({ where: { id: idAssociation } }),
    ]);
    // Les deux vérifications sont distinctes pour indiquer quelle référence est absente.
    if (!user) throw new NotFoundException(`Utilisateur ${idUser} introuvable`);
    if (!association) throw new NotFoundException(`Association ${idAssociation} introuvable`);
  }
}
