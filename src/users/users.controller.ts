import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiCreatedResponse, ApiParam, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UserInput } from './user.input.js';
import { UserUpdate } from './user.update.js';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';
import { Role } from '../roles/role.entity.js';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class UsersController {
  // NestJS injecte le service qui contient la logique métier des utilisateurs.
  constructor(private service: UsersService) {}

  // Renvoie la liste de tous les utilisateurs.
  @Get()
  public async getAll(): Promise<User[]> {
    return this.service.getAll();
  }

  // Renvoie l'utilisateur correspondant à l'identifiant indiqué dans l'URL.
  @ApiParam({ name: 'id', type: Number })
  @Get(':id')
  public async getById(@Param() parameter: { id: string }): Promise<User> {
    return this.service.getByid(Number(parameter.id));
  }

  // Renvoie tous les rôles de l'utilisateur(un par association)
  @ApiParam({ name: 'id', type: Number })
  @Get(':id/roles')
  public async getRoles(@Param() parameter: { id: string }): Promise<Role[]> {
    return this.service.getRoles(Number(parameter.id));
  }

  // Crée un utilisateur à partir des données reçues dans le corps de la requête.
  @Post()
  @ApiCreatedResponse({ description: "L'utilisateur a été créé avec succès." })
  public async createUser(@Body() input: UserInput): Promise<User> {
    return this.service.create(input.lastname, input.firstname, input.age, input.password);
  }

  // Modifie uniquement les champs présents dans le corps de la requête.
  @ApiParam({ name: 'id', type: Number })
  @Put(':id')
  @ApiCreatedResponse({ description: "L'utilisateur a été modifié avec succès." })
  public async updateUser(
    @Param() parameter: { id: string },
    @Body() input: UserUpdate,
  ): Promise<User> {
    return this.service.update(
      Number(parameter.id),
      input.lastname,
      input.firstname,
      input.age,
      input.password,
    );
  }

  // Supprime l'utilisateur correspondant à l'identifiant de l'URL.
  @ApiParam({ name: 'id', type: Number })
  @Delete(':id')
  public async deleteUser(@Param() parameter: { id: string }): Promise<boolean> {
    return this.service.delete(Number(parameter.id));
  }
}
