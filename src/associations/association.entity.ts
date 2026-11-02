import { Column, Entity, JoinTable, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../users/user.entity.js';

@Entity()
export class Association {
  @PrimaryGeneratedColumn()
  public id: number;

  @Column()
  public name: string;

  @ManyToMany(() => User, { eager: true }) //eager= true pour charger automatiquement les utilisateurs au moment du chargement de l'association
  @JoinTable()
  public users: User[];
}