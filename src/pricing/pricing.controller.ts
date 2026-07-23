import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { PricingService } from './pricing.service';
import { CreatePricingPlanDto, UpdatePricingPlanDto } from './dto/pricing.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('pricing')
@Controller('pricing')
export class PricingController {
  constructor(private pricingService: PricingService) {}

  @Get()
  @ApiOperation({ summary: 'List published pricing plans' })
  findAll() {
    return this.pricingService.findAllPublished();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a pricing plan (admin only)' })
  create(@Body() dto: CreatePricingPlanDto) {
    return this.pricingService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a pricing plan (admin only)' })
  update(@Param('id') id: string, @Body() dto: UpdatePricingPlanDto) {
    return this.pricingService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a pricing plan (admin only)' })
  remove(@Param('id') id: string) {
    return this.pricingService.remove(id);
  }
}
