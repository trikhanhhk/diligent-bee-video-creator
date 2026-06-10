import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import type { MusicCategory } from '@storystick/shared';

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  voiceId?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  theme?: string;

  @IsOptional()
  @IsString()
  musicCategory?: MusicCategory;

  @IsOptional()
  @IsNumber()
  @Min(0.5)
  @Max(2.0)
  speechSpeed?: number;
}
