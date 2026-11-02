import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Post, Put } from '@nestjs/common';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private service: UsersService) {}

  @Get()
  getAll(): User[] {
    return this.service.getAll();
  }

  @Get(':id')
  getById(@Param() parameter): User {
    const user = this.service.getById(+parameter.id);
    if (!user) {
      throw new HttpException('Aucun utilisateur trouvé', HttpStatus.NOT_FOUND);
    }
    return user;
  }

  @Post()
  create(@Body() input: any): User {
    return this.service.create(input.lastname, input.firstname, +input.age);
  }

  @Put(':id')
  update(@Param() parameter, @Body() input: any): User {
    const user = this.service.update(+parameter.id, input.lastname, input.firstname, input.age !== undefined ? +input.age : undefined);
    if (!user) {
      throw new HttpException('Aucun utilisateur trouvé', HttpStatus.NOT_FOUND);
    }
    return user;
  }

  @Delete(':id')
  delete(@Param() parameter): boolean {
    if (!this.service.delete(+parameter.id)) {
      throw new HttpException('Aucun utilisateur trouvé', HttpStatus.NOT_FOUND);
    }
    return true;
  }
}