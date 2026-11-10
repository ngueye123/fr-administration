import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Association } from '../associations/association.entity.js';
import { User } from '../users/user.entity.js';

@Entity()
export class Minute {
  // Identifiant généré automatiquement pour chaque procès-verbal.
  @ApiProperty({ description: 'The minute id', example: 1, type: Number, readOnly: true })
  @PrimaryGeneratedColumn()
  public id: number;

  // Date à laquelle l'assemblée générale s'est tenue.
  @ApiProperty({ description: 'The date of the general assembly', example: '12/12/2021' })
  @Column()
  public date: string;

  // Compte rendu texte des résolutions et décisions de l'assemblée.
  @ApiProperty({ description: 'The content of the minute', example: 'Accepted motions...' })
  @Column({ type: 'text' })
  public content: string;

  // Un procès-verbal peut associer plusieurs utilisateurs comme votants.
  // La table de jointure est chargée automatiquement lors de la lecture.
  @ManyToMany(() => User, (user) => user.minutes, { eager: true })
  @JoinTable()
  public voters: User[];

  // Chaque procès-verbal appartient à une seule association.
  // Eager charge aussi l'association; la suppression de celle-ci supprime ses procès-verbaux.
  @ManyToOne(() => Association, (association) => association.minutes, {
    eager: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'idAssociation', referencedColumnName: 'id' })
  public association: Relation<Association>;
}
