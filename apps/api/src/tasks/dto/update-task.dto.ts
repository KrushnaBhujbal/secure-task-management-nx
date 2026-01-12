import { IsOptional, IsString, IsInt } from 'class-validator';

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  status?: string; // TODO/IN_PROGRESS/DONE

  @IsOptional()
  @IsInt()
  order?: number;
}
