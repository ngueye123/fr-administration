import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiCreatedResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { UserInput } from './user.input.js';
import { UserUpdate } from './user.update.js';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class UsersController {
  constructor(private service: UsersService) {}

  @Get()
  public async getAll(): Promise<User[]> {
    return this.service.getAll();
  }

  @ApiParam({ name: 'id', type: Number })
  @Get(':id')
  public async getById(@Param() parameter: { id: string }): Promise<User> {
    return this.service.getByid(Number(parameter.id));
  }

  @Post()
  @ApiCreatedResponse({ description: "L'utilisateur a été créé avec succès." })
  public async createUser(@Body() input: UserInput): Promise<User> {
    return this.service.create(input.lastname, input.firstname, input.age, input.password);
  }

  @ApiParam({ name: 'id', type: Number })
  @Put(':id')
  @ApiCreatedResponse({ description: "L'utilisateur a été modifié avec succès." })
  public async updateUser(
    @Param() parameter: { id: string },
    @Body() input: UserUpdate,
  ): Promise<User> {
    return this.service.update(
      Number(parameter.id),
      input.lastname,
      input.firstname,
      input.age,
      input.password,
    );
  }

  @ApiParam({ name: 'id', type: Number })
  @Delete(':id')
  public async deleteUser(@Param() parameter: { id: string }): Promise<boolean> {
    return this.service.delete(Number(parameter.id));
  }
}
