import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UsersModule } from './users/users.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/user.entity.js';
import { join } from 'node:path';
import { AuthModule } from './auth/auth.module.js';
import { AssociationsModule } from './associations/associations.module.js';
import { RolesModule } from './roles/roles.module.js';
import { MinutesModule } from './minutes/minutes.module.js';
import { Association } from './associations/association.entity.js';
import { Role } from './roles/role.entity.js';
import { Minute } from './minutes/minute.entity.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: join(process.cwd(), 'mydatabase.db'),
      entities: [User, Association, Role, Minute],
      synchronize: true,
    }),
    UsersModule,
    AuthModule,
    AssociationsModule,
    RolesModule,
    MinutesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
