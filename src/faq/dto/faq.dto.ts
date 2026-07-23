import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateFaqDto {
  @ApiProperty() @IsString() @MaxLength(200) question: string;
  @ApiProperty() @IsString() @MaxLength(1000) answer: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() order?: number;
}

export class UpdateFaqDto extends CreateFaqDto {}
