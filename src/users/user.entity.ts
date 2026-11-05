import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
  @ApiProperty({ description: 'The user id', example: 1, type: Number, readOnly: true })
  @PrimaryGeneratedColumn()
  public id: number;

  @Column()
  public lastname: string;

  @Column()
  public firstname: string;

  @Column()
  public age: number;

  @Column({ type: 'text', nullable: true })
  public password: string | null;
}
