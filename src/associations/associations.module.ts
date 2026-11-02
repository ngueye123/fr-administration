import { Module } from '@nestjs/common';
import { AssociationsController } from './associations.controller.js';
import { AssociationsService } from './associations.service.js';
import { UsersModule } from '../users/users.module.js';

@Module({
  imports: [UsersModule],
  controllers: [AssociationsController],
  providers: [AssociationsService]
})
export class AssociationsModule {}
