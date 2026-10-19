import { Controller, Delete, Get, HttpException, NotFoundException, Param, Put } from '@nestjs/common';
import { Body, Post } from '@nestjs/common';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
    constructor(
        private service: UsersService
    ) {}
    @Get()
    getAll(): Promise<User[]> {
        return this.service.getUsers();
    }

    @Get(':id')
    getById(@Param() parameter: { id: number }): Promise<User> {
        
        return this.service.getByid(Number(parameter.id));
    }


    
@Post()
createUser(@Body() input: any): Promise<User>  {
    
    return this.service.create(input.lastname,input.firstname, input.age)
}

@Put(':id')
updateUser(@Param() parameter: { id: number }, @Body() input: any): Promise<User>  {
    return this.service.update(parameter.id,input.lastname,input.firstname, input.age);
}

@Delete(':id')
deleteUser(@Param() parameter:{ id : number}): Promise<Boolean> {
    return this.service.delete(parameter.id)
}


}
