import { Controller, Delete, Get, HttpException, NotFoundException, Param, Put } from '@nestjs/common';
import { Body, Post } from '@nestjs/common';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';
import { ApiTags } from '@nestjs/swagger';
import { ApiCreatedResponse } from '@nestjs/swagger';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { ApiProperty } from "@nestjs/swagger";

export class UserInput {

    @ApiProperty({
        description: 'The firstname of the user',
        example: "John",
        type: String,
    })
    public firstname: string;

    @ApiProperty({
        description: 'The lastname of the user',
        example: "Doe",
        type: String,
    })
    public lastname: string;

    @ApiProperty({
        description: 'The age of the user',
        minimum: 18,
        default: 18,
        type: Number,
    })
    public age: number;

     @ApiProperty({
        description: 'The password of the user',
        example: "cbeuiofeezfb",
        type: String,
    })
    public password: string;
}

@ApiTags('users')
@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class UsersController {
    constructor(
        private service: UsersService
    ) {}
    @Get()
    public async getAll(): Promise<User[]> {
        return this.service.getUsers();
    }

    @Get(':id')
    public async getById(@Param() parameter: { id: number }): Promise<User> {
        
        return this.service.getByid(Number(parameter.id));
    }
    
    @ApiCreatedResponse({
        description: 'l\' utilisateur est créé avec succès.'
    })
    @Post()
    public async createUser(@Body() input: UserInput): Promise<User>  {
        
        return this.service.create(input.lastname,input.firstname, input.age, input.password)
    }

    @Put(':id')
    public async updateUser(@Param() parameter: { id: number }, @Body() input: UserInput): Promise<User>  {
        return this.service.update(parameter.id,input.lastname,input.firstname, input.age, input.password);
    }

    @Delete(':id')
    public async deleteUser(@Param() parameter:{ id : number}): Promise<Boolean> {
        return this.service.delete(parameter.id)
    }


}


