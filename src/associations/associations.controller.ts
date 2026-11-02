import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Post, Put } from '@nestjs/common';
import { AssociationsService } from './associations.service.js';
import { Association } from './association.entity.js';
import { User } from '../users/user.entity.js';

@Controller('associations')
export class AssociationsController {
  //NestJS injecte automatiquement le service
  constructor(private service: AssociationsService) {}

  //Afichage de l'erreur 404 utilisée quand une association n'existe pas
  private notFound(id: string): HttpException {
    return new HttpException('Aucune association trouvée', HttpStatus.NOT_FOUND);
  }

  //Renvoie la liste de toutes les associations
  @Get()
  getAll(): Association[] {
    return this.service.getAll();
  }

  //Renvoie l'association dont l'id correspond à celui de l'URL
  @Get(':id')
  getById(@Param() parameter): Association {
    const association = this.service.getById(+parameter.id);
    if (!association) throw this.notFound(parameter.id);
    return association;
  }

  //Renvoie les membres d'une association
  @Get(':id/members')
  getMembers(@Param() parameter): User[] {
    const members = this.service.getMembers(+parameter.id);
    if (!members) throw this.notFound(parameter.id);
    return members;
  }

  //Créer une nouvelle association
  @Post()
  create(@Body() input: any): Association {
    return this.service.create(input.name, input.idUsers);
  }

  //Modifie une association existante en changeant que les champs envoyés
  @Put(':id')
  update(@Param() parameter, @Body() input: any): Association {
    const association = this.service.update(+parameter.id, input.name, input.idUsers);
    if (!association) throw this.notFound(parameter.id);
    return association;
  }

  //upprime l'association dont l'id est dans l'URL
  @Delete(':id')
  delete(@Param() parameter): boolean {
    if (!this.service.delete(+parameter.id)) throw this.notFound(parameter.id);
    return true;
  }
}