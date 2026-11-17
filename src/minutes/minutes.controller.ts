import { Body, Controller, Delete, Get, NotFoundException, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiCreatedResponse, ApiParam, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Minute } from './minute.entity.js';
import { MinuteInput } from './minute.input.js';
import { MinuteUpdate } from './minute.update.js';
import { MinutesService } from './minutes.service.js';

@ApiTags('minutes')
@ApiBearerAuth()
@Controller('minutes')
@UseGuards(AuthGuard('jwt'))
export class MinutesController {
  // NestJS injecte le service chargé de la logique métier des procès-verbaux.
  constructor(private service: MinutesService) {}

  // Renvoie la liste de tous les procès-verbaux.
  @Get()
  public async getAll(): Promise<Minute[]> {
    return this.service.getAll();
  }

  // Renvoie le procès-verbal correspondant à l'identifiant de l'URL.
  @ApiParam({ name: 'id', type: Number })
  @Get(':id')
  public async getById(@Param() parameters: { id: string }): Promise<Minute> {
    const minute = await this.service.getById(Number(parameters.id));
    if (!minute) throw new NotFoundException('Aucun procès-verbal trouvé');
    return minute;
  }

  // Crée un procès-verbal à partir des données reçues dans le corps de la requête.
  @Post()
  @ApiCreatedResponse({ description: 'Le procès-verbal a été créé avec succès.' })
  public async create(@Body() input: MinuteInput): Promise<Minute> {
    return this.service.create(
      input.content,
      input.idVoters,
      input.date,
      input.idAssociation,
    );
  }

  // Met à jour les champs fournis pour le procès-verbal ciblé.
  @ApiParam({ name: 'id', type: Number })
  @Put(':id')
  public async update(
    @Param() parameters: { id: string },
    @Body() input: MinuteUpdate,
  ): Promise<Minute> {
    return this.service.update(
      Number(parameters.id),
      input.content,
      input.idVoters,
      input.date,
      input.idAssociation,
    );
  }

  // Supprime le procès-verbal identifié dans l'URL.
  @ApiParam({ name: 'id', type: Number })
  @Delete(':id')
  public async delete(@Param() parameters: { id: string }): Promise<boolean> {
    const deleted = await this.service.delete(Number(parameters.id));
    if (!deleted) throw new NotFoundException('Aucun procès-verbal trouvé');
    return true;
  }
}
