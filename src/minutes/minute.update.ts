import { ApiPropertyOptional } from '@nestjs/swagger';

// Champs modifiables d'un procès-verbal; seuls ceux fournis seront remplacés.
export class MinuteUpdate {
  @ApiPropertyOptional({
    description: 'The new content of the minute',
    example: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    type: String,
  })
  public content?: string;

  @ApiPropertyOptional({
    description: 'The new ids of the voters, who must be members of the association',
    example: [1, 2, 3],
    type: [Number],
  })
  public idVoters?: number[];

  @ApiPropertyOptional({ description: 'The new date of the general assembly', example: '12/12/2021' })
  public date?: string;

  @ApiPropertyOptional({ description: 'The new id of the association', example: 1, type: Number })
  public idAssociation?: number;
}
