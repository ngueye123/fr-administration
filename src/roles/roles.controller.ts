import { Body, Controller, Delete, Get, NotFoundException, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiCreatedResponse, ApiParam, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from './role.entity.js';
import { RoleInput } from './role.input.js';
import { RoleUpdate } from './role.update.js';
import { RolesService } from './roles.service.js';
import { User } from '../users/user.entity.js';

@ApiTags('roles')
@ApiBearerAuth()
@Controller('roles')
@UseGuards(AuthGuard('jwt'))
export class RolesController {
  // NestJS injecte le service chargé des opérations sur les rôles.
  constructor(private service: RolesService) {}

  // Renvoie la liste de tous les rôles.
  @Get()
  public async getAll(): Promise<Role[]> {
    return this.service.getAll();
  }

  //Renvoie les utilisateurs qui ont le rôle donné(/roles/users/President)
  @ApiParam({ name: 'name', type: String })
  @Get('users/:name')
  public async getUsersByRoleName(@Param() parameters: { name: string }): Promise<User[]> {
    return this.service.getUsersByRoleName(parameters.name);
  }

  // Récupère un rôle à partir des deux parties de sa clé composite.
  @ApiParam({ name: 'idUser', type: Number })
  @ApiParam({ name: 'idAssociation', type: Number })
  @Get(':idUser/:idAssociation')
  public async getByIds(
    @Param() parameters: { idUser: string; idAssociation: string },
  ): Promise<Role> {
    const role = await this.service.getByIds(
      Number(parameters.idUser),
      Number(parameters.idAssociation),
    );
    if (!role) throw new NotFoundException('Aucun rôle trouvé');
    return role;
  }

  // Crée le rôle décrit dans le corps de la requête.
  @Post()
  @ApiCreatedResponse({ description: 'Le rôle a été créé avec succès.' })
  public async create(@Body() input: RoleInput): Promise<Role> {
    return this.service.create(input.name, input.idUser, input.idAssociation);
  }

  // Modifie le nom du rôle identifié par l'utilisateur et l'association.
  @ApiParam({ name: 'idUser', type: Number })
  @ApiParam({ name: 'idAssociation', type: Number })
  @Put(':idUser/:idAssociation')
  public async update(
    @Param() parameters: { idUser: string; idAssociation: string },
    @Body() input: RoleUpdate,
  ): Promise<Role> {
    return this.service.update(
      Number(parameters.idUser),
      Number(parameters.idAssociation),
      input.name,
    );
  }

  // Supprime le rôle correspondant aux deux identifiants de l'URL.
  @ApiParam({ name: 'idUser', type: Number })
  @ApiParam({ name: 'idAssociation', type: Number })
  @Delete(':idUser/:idAssociation')
  public async delete(
    @Param() parameters: { idUser: string; idAssociation: string },
  ): Promise<boolean> {
    const deleted = await this.service.delete(
      Number(parameters.idUser),
      Number(parameters.idAssociation),
    );
    if (!deleted) throw new NotFoundException('Aucun rôle trouvé');
    return true;
  }
}
