import { Column, Entity, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id!: number;
    @Column()
    lastname!: string;
    @Column()
    firstname!: string;
    @Column()
    age!: number;
    @Column({ type: 'text', nullable: true })
    password!: string | null;
}
