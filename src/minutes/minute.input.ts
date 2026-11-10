import { ApiProperty } from '@nestjs/swagger';

// Données obligatoires nécessaires à la création d'un procès-verbal.
export class MinuteInput {
  @ApiProperty({
    description: 'The content of the minute, relating the accepted motions',
    example: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    type: String,
  })
  public content: string;

  @ApiProperty({
    description: 'The ids of the voters, who must be members of the association',
    example: [1, 2, 3],
    type: [Number],
  })
  public idVoters: number[];

  @ApiProperty({ description: 'The date of the general assembly', example: '12/12/2021' })
  public date: string;

  @ApiProperty({ description: 'The id of the association', example: 1, type: Number })
  public idAssociation: number;
}
