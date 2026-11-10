import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Association } from '../associations/association.entity.js';
import { User } from '../users/user.entity.js';

@Entity()
export class Role {
  // Le rôle est identifié par le couple utilisateur-association.
  @ApiProperty({ description: 'The id of the user', example: 1, type: Number })
  @PrimaryColumn()
  public idUser: number;

  @ApiProperty({ description: 'The id of the association', example: 1, type: Number })
  @PrimaryColumn()
  public idAssociation: number;

  @ApiProperty({ description: 'The name of the role', example: 'President', type: String })
  @Column()
  public name: string;

  // Chaque rôle appartient à un seul utilisateur; il est supprimé avec cet utilisateur.
  @ManyToOne(() => User, (user) => user.roles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idUser', referencedColumnName: 'id' })
  public user: Relation<User>;

  // Chaque rôle est défini dans une seule association.
  @ManyToOne(() => Association, (association) => association.roles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idAssociation', referencedColumnName: 'id' })
  public association: Relation<Association>;
}
