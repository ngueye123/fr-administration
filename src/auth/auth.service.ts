import { Injectable,HttpException, BadRequestException } from '@nestjs/common';
import { User } from '../users/user.entity.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly repository: Repository<User>,
        private readonly jwtService: JwtService,
   ){}
    public async validateUser(id: number, password: string) : Promise<User> {
        if(!Number.isInteger(id)||id<=0){
             throw new BadRequestException('identifiant doit etre un entier');
        }
        const user = await this.repository.findOneBy({id});
        if (!user) {
            throw new HttpException(`Utilisateur ${id} introuvable`,404);
        }
        if (user.password && await bcrypt.compare(password, user.password)) {
            return user
        }
        else{
            throw new HttpException(`Mot de passe incorrect`,401);
        }
    }

    async login(user: User): Promise<{ access_token: string }> {
        const payload = { username: user.id };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }
}
