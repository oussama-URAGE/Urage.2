import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreatePricingPlanDto {
  @ApiProperty() @IsString() @MaxLength(60) slug: string;
  @ApiProperty() @IsString() @MaxLength(60) name: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() price?: number;
  @ApiProperty() @IsString() @MaxLength(300) tagline: string;
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  features: string[];
  @ApiPropertyOptional() @IsOptional() @IsBoolean() highlighted?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsInt() order?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() published?: boolean;
}

export class UpdatePricingPlanDto extends CreatePricingPlanDto {}
