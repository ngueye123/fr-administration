import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Post, Put, UseGuards, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AssociationsService } from './associations.service.js';
//import { Association } from './association.entity.js';
import { AssociationsDTO } from './association.dto.js';
import { User } from '../users/user.entity.js';
import { ApiParam, ApiCreatedResponse, ApiTags, ApiQuery, ApiBearerAuth, ApiOkResponse} from '@nestjs/swagger';
import { AssociationInput } from './association.input.js';
import { AssociationUpdate } from './association.update.js';
import { Minute } from '../minutes/minute.entity.js';

@ApiTags('associations')
@ApiBearerAuth()
@Controller('associations')
@UseGuards(AuthGuard('jwt'))
export class AssociationsController {
  //NestJS injecte automatiquement le service
  constructor(private service: AssociationsService) {}

  //Afichage de l'erreur 404 utilisée quand une association n'existe pas
  private notFound(id: string): HttpException {
    return new HttpException('Aucune association trouvée', HttpStatus.NOT_FOUND);
  }

  //Renvoie la liste de toutes les associations
  @ApiOkResponse({ type: AssociationsDTO, isArray: true })//pour voir DTO sur swagger
  @Get()
  async getAll(): Promise<AssociationsDTO[]> {
    return await this.service.getAll();
  }

  //Renvoie l'association dont l'id correspond à celui de l'URL
  @ApiOkResponse({ type: AssociationsDTO })//pour voir DTO sur swagger
  @ApiParam({ name: 'id', type: Number })
  @Get(':id')
  async getById(@Param() parameter): Promise<AssociationsDTO> {
    const association = await this.service.getById(+parameter.id);
    if (!association) throw this.notFound(parameter.id);
    return association;
  }

  //Renvoie les membres d'une association
  @ApiParam({ name: 'id', type: Number })
  @Get(':id/members')
  async getMembers(@Param() parameter): Promise<User[]> {
    const members = await this.service.getMembers(+parameter.id);
    if (!members) throw this.notFound(parameter.id);
    return members;
  }

  //Créer une nouvelle association
  @Post()
  @ApiCreatedResponse({ description: 'The association has been created successfully' })
  async create(@Body() input: AssociationInput): Promise<AssociationsDTO> {
    return await this.service.create(input.name, input.idUsers);
  }

  //Modifie une association existante en changeant que les champs envoyés
  @ApiParam({ name: 'id', type: Number })
  @Put(':id')
  @ApiCreatedResponse({ description: 'The association has been updated successfully' })
  async update(@Param() parameter, @Body() input: AssociationUpdate): Promise<AssociationsDTO> {
    const association = await this.service.update(+parameter.id, input.name, input.idUsers);
    if (!association) throw this.notFound(parameter.id);
    return association;
  }

  //upprime l'association dont l'id est dans l'URL
  @ApiParam({ name: 'id', type: Number })
  @Delete(':id')
  @ApiCreatedResponse({ description: 'The association has been deleted successfully' })
  async delete(@Param() parameter): Promise<boolean> {
    if (!await this.service.delete(+parameter.id)) throw this.notFound(parameter.id);
    return true;
  }

  //Renvoie les procès-verbaux d'une association(/associations/1/minutes?sort=date&order=DESC)
  @ApiParam({ name: 'id', type: Number })
  @ApiQuery({ name: 'sort', required: false, enum: ['date', 'id'] })
  @ApiQuery({ name: 'order', required: false, enum: ['ASC', 'DESC'] })
  @Get(':id/minutes')
  async getMinutes(
    @Param() parameter,
    @Query('sort') sort?: string,
    @Query('order') order?: string,
  ): Promise<Minute[]> {
    const minutes = await this.service.getMinutes(+parameter.id, sort, order);
    if (!minutes) throw this.notFound(parameter.id);
    return minutes;
  }
}