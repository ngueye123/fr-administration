import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Post, Put } from '@nestjs/common';
import { User } from './user.entity.js';

//un simple tableau en mémoire (remplaçement temporaire de la BDD)
const users: User[] = [new User(0, 'Doe', 'John')];

@Controller('users')
export class UsersController {
  //Renvoie la liste de tous les utilisateurs
  @Get()
  getAll(): User[] {
    return users;
  }

  /**
   *Renvoie l'utilisateur dont l'id correspond à celui de l'URL
   *filter() accepte une fonction lambda qui vérifie l'égalité des ids
   */
  @Get(':id')
  getById(@Param() parameter): User {
    const found = users.filter((u) => u.id === +parameter.id); // le + pour convertir en nombre (id de l'url arrrive en string)
    if (found.length === 0) {
      throw new HttpException(`Aucun utilisateur trouvé`, HttpStatus.NOT_FOUND);
    }
    return found[0];
  }

  /**
   * Crée un nouvel utilisateur
   * C'est le serveur qui choisit l'id (AUTO-INCRÉMENTATION)
    */
  @Post()
  create(@Body() input: any): User {
    const newId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 0;//le plus grand id existant + 1 ou 0: '...' pour séparées les valeurs du tableau renvoyé par map()
    const user = new User(newId, input.lastname, input.firstname);
    users.push(user);
    return user;
  }

  /**
   * Modifie un utilisateur existant en changeant que les champs envoyés 
   */
  @Put(':id')
  update(@Param() parameter, @Body() input: any): User {
    const user = this.getById(parameter);
    if (input.firstname !== undefined) user.firstname = input.firstname;
    if (input.lastname !== undefined) user.lastname = input.lastname;
    return user;
  }

  /**
   * Supprime l'utilisateur en cherchant sa position dans le tableau
   */
  @Delete(':id')
  delete(@Param() parameter): boolean {
    const index = users.findIndex((u) => u.id === +parameter.id);
    if (index === -1) {
      throw new HttpException(`Aucun utilisateur trouvé`, HttpStatus.NOT_FOUND);
    }
    users.splice(index, 1);
    return true;
  }
}