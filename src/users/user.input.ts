import { ApiProperty } from '@nestjs/swagger';

export class UserInput {
  @ApiProperty({ description: 'First name: ', example: 'John', type: String })
  public firstname: string;

  @ApiProperty({ description: 'Last name: ', example: 'Doe', type: String })
  public lastname: string;

  @ApiProperty({ description: 'Age: ', minimum: 18, default: 18, type: Number })
  public age: number;

  @ApiProperty({ description: 'Password: ', type: String, writeOnly: true })
  public password: string;
}