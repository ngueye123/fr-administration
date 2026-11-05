import { ApiPropertyOptional } from '@nestjs/swagger';

export class AssociationUpdate {
  @ApiPropertyOptional({ description: 'The new name: ', example: 'ISATI', type: String })
  public name?: string;

  @ApiPropertyOptional({ description: 'The new list of member ids: ', example: [1, 2], type: [Number] })
  public idUsers?: number[];
}