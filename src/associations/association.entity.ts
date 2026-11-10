import { Column, Entity, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../users/user.entity.js';
import { ApiProperty } from '@nestjs/swagger';
import { Minute } from '../minutes/minute.entity.js';
import { Role } from '../roles/role.entity.js';

@Entity()
export class Association {
  @ApiProperty({ description: 'The association id: ', example: 1, type: Number, readOnly: true})
  @PrimaryGeneratedColumn()
  public id: number;

  @Column()
  public name: string;

  @ManyToMany(() => User, { eager: true }) //eager= true pour charger automatiquement les utilisateurs au moment du chargement de l'association
  @JoinTable()
  public users: User[];

  @OneToMany(() => Role, (role) => role.association)
  public roles: Role[];

  @OneToMany(() => Minute, (minute) => minute.association)
  public minutes: Minute[];
}