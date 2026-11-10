import { ApiPropertyOptional } from '@nestjs/swagger';

// Champs modifiables d'un rôle; le nom est facultatif pour permettre une mise à jour partielle.
export class RoleUpdate {
  @ApiPropertyOptional({
    description: 'The new name of the role of the given user in the given association',
    example: 'President',
    type: String,
  })
  public name?: string;
}
