import { ApiProperty } from '@nestjs/swagger';

export class AssociationInput {
  @ApiProperty({ description: 'The name :', example: 'ISATI', type: String })
  public name: string;

  @ApiProperty({ description: 'The ids of the members: ', example: [1, 2], type: [Number] })
  public idUsers: number[];
}