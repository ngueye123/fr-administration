import { Injectable, Param,HttpException } from '@nestjs/common';
import { User } from './user.entity.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';


@Injectable()
export class UsersService {
   constructor(
        @InjectRepository(User)
        private repository: Repository<User>
   ){}

    async getUsers(): Promise<User[]>{
        return this.repository.find();
    }

    async getByid(id:number): Promise<User>{
        const user = await this.repository.findOneBy({id});
            if (!user) {
                throw new HttpException(`Utilisateur ${id} introuvable`,404);
            }
            return user;
        
    }

   
    async create(lastname: string, firstname: string, age: number, password: string): Promise<User>{
        const saltOrRounds = 10;
        const hash = await bcrypt.hash(password, saltOrRounds);
        const newUser = this.repository.create({
            lastname:lastname,
            firstname:firstname,
            age:age,
            password:hash,
        })
        return this.repository.save(newUser)
    }

    async update(id:number, lastname: string, firstname: string, age: number,password: string):Promise<User>{
      

        const user = await this.repository.findOneBy({id});
        if (!user) {
            throw new HttpException(`Utilisateur ${id} introuvable`,404);
        }

        if(lastname!=undefined){
            user.lastname=lastname
        }
        if(firstname!=undefined){
            user.firstname=firstname
        }
        if(age!=undefined){
            user.age=age
        }
        if(password!=undefined){
            const saltOrRounds = 10;
            const hash = await bcrypt.hash(password, saltOrRounds);
            user.password=hash
        }

        return this.repository.save(user)
    }

    async delete(id:number): Promise<boolean>{
        const result = await this.repository.delete(id);
        return (result.affected ?? 0) > 0;
    
    
    }
}
