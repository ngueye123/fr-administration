import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Association } from '../associations/association.entity.js';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { Minute } from './minute.entity.js';

@Injectable()
export class MinutesService {
  // Le service utilise les repositories des procès-verbaux et des associations,
  // ainsi que UsersService pour charger et valider les votants.
  constructor(
    @InjectRepository(Minute)
    private repository: Repository<Minute>,
    @InjectRepository(Association)
    private associationsRepository: Repository<Association>,
    private usersService: UsersService,
  ) {}

  // Renvoie tous les procès-verbaux avec leur association et leurs votants.
  public async getAll(): Promise<Minute[]> {
    return this.repository.find();
  }

  // Recherche un procès-verbal par son identifiant.
  public async getById(id: number): Promise<Minute> {
    return this.repository.findOne({ where: { id } });
  }

  // Crée un procès-verbal après avoir vérifié l'association et ses votants.
  public async create(
    content: string,
    idVoters: number[],
    date: string,
    idAssociation: number,
  ): Promise<Minute> {
    const association = await this.getAssociation(idAssociation);
    const voters = await this.getAssociationVoters(idVoters, association);
    const minute = this.repository.create({ content, voters, date, association });
    return this.repository.save(minute);
  }

  // Met à jour uniquement les champs fournis dans la requête.
  public async update(
    id: number,
    content?: string,
    idVoters?: number[],
    date?: string,
    idAssociation?: number,
  ): Promise<Minute> {
    const minute = await this.getById(id);
    if (!minute) throw new NotFoundException(`Procès-verbal ${id} introuvable`);

    const association =
      idAssociation === undefined ? minute.association : await this.getAssociation(idAssociation);
    if (content !== undefined) minute.content = content;
    if (date !== undefined) minute.date = date;
    if (idAssociation !== undefined) minute.association = association;
    if (idVoters !== undefined || idAssociation !== undefined) {
      // Un changement d'association ne doit pas laisser des votants non membres.
      const voterIds = idVoters ?? minute.voters.map((voter) => voter.id);
      minute.voters = await this.getAssociationVoters(voterIds, association);
    }
    return this.repository.save(minute);
  }

  // Supprime un procès-verbal et indique si la suppression a eu lieu.
  public async delete(id: number): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  // Charge l'association cible ou renvoie une erreur si son identifiant est invalide/inconnu.
  private async getAssociation(id: number): Promise<Association> {
    if (!Number.isInteger(id)) {
      throw new BadRequestException("L'identifiant de l'association doit être un nombre entier.");
    }
    const association = await this.associationsRepository.findOne({ where: { id } });
    if (!association) throw new NotFoundException(`Association ${id} introuvable`);
    return association;
  }

  // Vérifie que chaque votant existe et fait partie des membres de l'association.
  private async getAssociationVoters(
    ids: number[],
    association: Association,
  ): Promise<User[]> {
    if (!Array.isArray(ids) || !ids.every(Number.isInteger)) {
      throw new BadRequestException('La liste des votants doit être un tableau de nombres entiers.');
    }
    const users = await this.usersService.getByIds(ids);
    const requestedIds = new Set(ids);
    // Le nombre d'identifiants trouvés doit correspondre au nombre demandé.
    if (new Set(users.map((user) => user.id)).size !== requestedIds.size) {
      throw new BadRequestException('Un ou plusieurs votants sont introuvables.');
    }
    // L'association est chargée avec ses membres pour vérifier l'appartenance de chaque votant.
    const memberIds = new Set((association.users ?? []).map((user) => user.id));
    if (ids.some((id) => !memberIds.has(id))) {
      throw new BadRequestException('Tous les votants doivent être membres de l’association.');
    }
    return users;
  }
}
