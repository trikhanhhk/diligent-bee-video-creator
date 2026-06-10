import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectController } from './project.controller.js';
import { ProjectService } from './project.service.js';
import { ProjectEntity } from '../../entities/project.entity.js';
import { CharacterEntity } from '../../entities/character.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectEntity, CharacterEntity])],
  controllers: [ProjectController],
  providers: [ProjectService],
  exports: [ProjectService],
})
export class ProjectModule {}
