import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, ManyToMany, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Minute } from '../minutes/minute.entity.js';
import { Role } from '../roles/role.entity.js';

@Entity()
export class User {
  // Identifiant généré automatiquement par la base de données.
  @ApiProperty({ description: 'The user id', example: 1, type: Number, readOnly: true })
  @PrimaryGeneratedColumn()
  public id: number;

  // Informations personnelles de l'utilisateur.
  @Column()
  public lastname: string;

  @Column()
  public firstname: string;

  @Column()
  public age: number;

  // Le mot de passe est nullable pour les utilisateurs créés sans identifiant de connexion.
  @Column({ type: 'text', nullable: true })
  public password: string | null;

  // Un utilisateur peut avoir un rôle différent dans chacune de ses associations.
  @OneToMany(() => Role, (role) => role.user)
  public roles: Role[];

  // Relation avec les procès-verbaux où l'utilisateur est enregistré comme votant.
  @ManyToMany(() => Minute, (minute) => minute.voters)
  public minutes: Minute[];
}
