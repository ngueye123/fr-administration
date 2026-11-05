import { BadRequestException, HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { In, Repository } from 'typeorm';
import { User } from './user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private repository: Repository<User>,
  ) {}

  public async getAll(): Promise<User[]> {
    return this.repository.find();
  }

  public async getUsers(): Promise<User[]> {
    return this.getAll();
  }

  public async getById(id: number): Promise<User> {
    return this.repository.findOne({ where: { id } });
  }

  public async getByid(id: number): Promise<User> {
    const user = await this.getById(id);
    if (!user) {
      throw new HttpException(`Utilisateur ${id} introuvable`, 404);
    }
    return user;
  }

  public async getByIds(ids: number[]): Promise<User[]> {
    if (!Array.isArray(ids) || !ids.every(Number.isInteger)) {
      throw new BadRequestException('La liste des identifiants utilisateurs doit être un tableau de nombres entiers.');
    }
    if (ids.length === 0) return [];
    return this.repository.findBy({ id: In(ids) });
  }

  public async create(
    lastname: string,
    firstname: string,
    age: number,
    password?: string,
  ): Promise<User> {
    const hashedPassword = password ? await bcrypt.hash(password, 10) : null;
    const user = this.repository.create({ lastname, firstname, age, password: hashedPassword });
    return this.repository.save(user);
  }

  public async update(
    id: number,
    lastname?: string,
    firstname?: string,
    age?: number,
    password?: string,
  ): Promise<User> {
    const user = await this.getById(id);
    if (!user) {
      throw new HttpException(`Utilisateur ${id} introuvable`, 404);
    }
    if (lastname !== undefined) user.lastname = lastname;
    if (firstname !== undefined) user.firstname = firstname;
    if (age !== undefined) user.age = age;
    if (password !== undefined) user.password = await bcrypt.hash(password, 10);
    return this.repository.save(user);
  }

  public async delete(id: number): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
