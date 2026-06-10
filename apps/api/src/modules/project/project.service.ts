import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { StoryboardPlanner } from '@storystick/storyboard';
import { ProjectEntity } from '../../entities/project.entity.js';
import { CharacterEntity } from '../../entities/character.entity.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(ProjectEntity)
    private readonly projectRepo: Repository<ProjectEntity>,
    @InjectRepository(CharacterEntity)
    private readonly characterRepo: Repository<CharacterEntity>,
    private readonly config: ConfigService,
  ) {}

  async create(dto: CreateProjectDto): Promise<ProjectEntity> {
    const project = this.projectRepo.create({
      title: dto.title,
      content: dto.content,
      status: 'draft',
      config: {
        voiceId: dto.voiceId ?? this.config.get('TTS_DEFAULT_VOICE', 'vi_female_01'),
        language: dto.language ?? 'vi',
        theme: dto.theme,
        musicCategory: dto.musicCategory,
        speechSpeed: dto.speechSpeed ?? 1.0,
      },
    });
    return this.projectRepo.save(project);
  }

  async findAll(): Promise<ProjectEntity[]> {
    return this.projectRepo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<ProjectEntity> {
    const project = await this.projectRepo.findOne({
      where: { id },
      relations: ['characters', 'videoJobs'],
    });
    if (!project) throw new NotFoundException(`Project ${id} not found`);
    return project;
  }

  async update(id: string, dto: UpdateProjectDto): Promise<ProjectEntity> {
    const project = await this.findOne(id);
    if (dto.title) project.title = dto.title;
    if (dto.content) project.content = dto.content;
    project.config = {
      ...project.config,
      ...(dto.voiceId && { voiceId: dto.voiceId }),
      ...(dto.language && { language: dto.language }),
      ...(dto.theme && { theme: dto.theme }),
      ...(dto.musicCategory && { musicCategory: dto.musicCategory }),
      ...(dto.speechSpeed && { speechSpeed: dto.speechSpeed }),
    };
    return this.projectRepo.save(project);
  }

  async delete(id: string): Promise<void> {
    const project = await this.findOne(id);
    await this.projectRepo.remove(project);
  }

  async generateStoryboard(id: string): Promise<ProjectEntity> {
    const project = await this.findOne(id);
    project.status = 'planning';
    await this.projectRepo.save(project);

    const planner = new StoryboardPlanner({
      provider: (this.config.get('LLM_PROVIDER', 'deepseek') as 'deepseek' | 'openai'),
      apiKey: this.getLlmApiKey(),
      apiUrl: this.getLlmApiUrl(),
      model: this.config.get('LLM_MODEL', 'deepseek-chat'),
    });

    const storyboard = await planner.plan(project.content, project.config.theme);
    project.storyboard = storyboard;
    project.title = storyboard.title;
    project.status = 'storyboard_ready';

    if (storyboard.music_category && !project.config.musicCategory) {
      project.config.musicCategory = storyboard.music_category;
    }

    await this.projectRepo.save(project);

    await this.characterRepo.delete({ projectId: id });
    for (const char of storyboard.characters) {
      const entity = this.characterRepo.create({
        projectId: id,
        name: char.name ?? char.id,
        type: char.type,
        species: char.species,
        appearanceJson: char.appearance ?? {},
      });
      await this.characterRepo.save(entity);
    }

    return this.findOne(id);
  }

  private getLlmApiKey(): string {
    const provider = this.config.get('LLM_PROVIDER', 'deepseek');
    return provider === 'openai'
      ? this.config.get('OPENAI_API_KEY', '')
      : this.config.get('DEEPSEEK_API_KEY', '');
  }

  private getLlmApiUrl(): string {
    const provider = this.config.get('LLM_PROVIDER', 'deepseek');
    return provider === 'openai'
      ? this.config.get('OPENAI_API_URL', 'https://api.openai.com/v1')
      : this.config.get('DEEPSEEK_API_URL', 'https://api.deepseek.com/v1');
  }
}
