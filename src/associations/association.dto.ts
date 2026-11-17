import { ApiProperty } from '@nestjs/swagger';
import { Member } from './association.member.js';

//L'association telle qu'on l'envoie au client (son nom et la liste de ses membres avec leur rôle)
export class AssociationsDTO {
  @ApiProperty({ description: 'The association id', example: 1, type: Number })
  public id: number;

  @ApiProperty({ description: 'The name of the association', example: 'ISATI', type: String })
  public name: string;

  @ApiProperty({ description: 'The members of the association with their role', type: [Member] })
  public members: Member[];
}