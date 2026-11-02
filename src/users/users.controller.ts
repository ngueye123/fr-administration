import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Post, Put } from '@nestjs/common';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  //NestJS injecte automatiquement le service
  constructor(private service: UsersService) {}

  //Retourner la liste de tous les utilisateurs
  @Get()
  async getAll(): Promise<User[]> {
    return this.service.getAll();
  }

  //Retourner l'utilisateur dont l'id correspond à celui de l'URL
  @Get(':id')
  async getById(@Param() parameter): Promise<User> {
    const user = await this.service.getById(+parameter.id);
    if (!user) {
      throw new HttpException('Aucun utilisateur trouvé', HttpStatus.NOT_FOUND);
    }
    return user;
  }

  //Créer un nouvel utilisateur
  @Post()
  async create(@Body() input: any): Promise<User> {
    return this.service.create(input.lastname, input.firstname, +input.age);
  }

  //Modifie un utilisateur existant en changeant que les champs envoyés
  @Put(':id')
  async update(@Param() parameter, @Body() input: any): Promise<User> {
    const user = await this.service.update(+parameter.id, input.lastname, input.firstname, input.age !== undefined ? +input.age : undefined);
    if (!user) {
      throw new HttpException('Aucun utilisateur trouvé', HttpStatus.NOT_FOUND);
    }
    return user;
  }

  //Supprime l'utilisateur dont l'id est dans l'URL
  @Delete(':id')
  async delete(@Param() parameter): Promise<boolean> {
    if (!(await this.service.delete(+parameter.id))) {
      throw new HttpException('Aucun utilisateur trouvé', HttpStatus.NOT_FOUND);
    }
    return true;
  }
}