import { ApiProperty } from '@nestjs/swagger';

//Un membre d'une association tel qu'on l'envoie au client (sans id ni mot de passe)
export class Member {
  @ApiProperty({ description: 'Last name of the member', example: 'Doe', type: String })
  public name: string;

  @ApiProperty({ description: 'First name of the member', example: 'John', type: String })
  public firstname: string;

  @ApiProperty({ description: 'Age of the member', example: 23, type: Number })
  public age: number;

  @ApiProperty({
    description: 'Role of the member in the association (null if no role)',
    example: 'President',
    type: String,
    nullable: true,
  })
  public role: string;
}