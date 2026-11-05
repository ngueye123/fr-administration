import { ApiPropertyOptional } from '@nestjs/swagger';

export class UserUpdate {
  @ApiPropertyOptional({ description: 'The new first name: ', example: 'John', type: String })
  public firstname?: string;

  @ApiPropertyOptional({ description: 'The new last name: ', example: 'Doe', type: String })
  public lastname?: string;

  @ApiPropertyOptional({ description: 'The new age: ', minimum: 18, type: Number })
  public age?: number;

  @ApiPropertyOptional({ description: 'The new password: ', type: String, writeOnly: true })
  public password?: string;
}