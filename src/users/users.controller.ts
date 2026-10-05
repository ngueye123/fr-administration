import { Controller, Delete, Get, HttpException, NotFoundException, Param, Put } from '@nestjs/common';
import { Body, Post } from '@nestjs/common';
import { User } from './user.entity.js';

const users : User[] = [
    {
        id: 0,
        lastname: 'Doe',
        firstname: 'John'
    }
]
@Controller('users')
export class UsersController {
    @Get()
    getAll(): User[] {
        return users;
    }

    @Get(':id')
    getById(@Param() parameter: { id: number }): User {
        const user = users.find((user) => user.id === Number(parameter.id));
        if (!user) {
            throw new HttpException(`Utilisateur ${parameter.id} introuvable`,404);
        }
        return user;
    }


    
@Post()
createUser(@Body() input: any): User {
    const user = new User();
    user.id = users.length;
    user.lastname = input.lastname;
    user.firstname = input.firstname;
    users.push(user);
    return user;
}

@Put(':id')
updateUser(@Param() parameter: { id: number }, @Body() input: any): User {
    const user = users.find((user) => user.id === Number(parameter.id));
    if (!user) {
        throw new HttpException(`Utilisateur ${parameter.id} introuvable`,404);
    }

    if (input.lastname !== undefined) {
        users[parameter.id].lastname = input.lastname;
    }
    if (input.firstname !== undefined) {
        users[parameter.id].firstname = input.firstname;
    }
    return users[parameter.id];
}

@Delete(':id')
deleteUser(@Param() parameter:{ id : number}): boolean{
    const userIndex = users.findIndex((user) => user.id === Number(parameter.id));
    if (userIndex === -1) {
        throw new HttpException(`Utilisateur ${parameter.id} introuvable`,404);
    }
    
    const deletedUsers = users.splice(userIndex, 1);
    return deletedUsers.length === 1;
}


}
