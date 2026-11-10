import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Association } from '../associations/association.entity.js';
import { UsersModule } from '../users/users.module.js';
import { Minute } from './minute.entity.js';
import { MinutesController } from './minutes.controller.js';
import { MinutesService } from './minutes.service.js';

@Module({
  // UsersModule fournit UsersService pour charger et valider les votants.
  imports: [TypeOrmModule.forFeature([Minute, Association]), UsersModule],
  controllers: [MinutesController],
  providers: [MinutesService],
})
export class MinutesModule {}
