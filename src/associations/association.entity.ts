import { Column, Entity, JoinTable, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../users/user.entity.js';
import { ApiProperty } from '@nestjs/swagger';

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
}