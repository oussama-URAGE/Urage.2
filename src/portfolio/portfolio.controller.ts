import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { PortfolioService } from './portfolio.service';
import {
  CreatePortfolioItemDto,
  UpdatePortfolioItemDto,
} from './dto/portfolio.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('portfolio')
@Controller('portfolio')
export class PortfolioController {
  constructor(private portfolioService: PortfolioService) {}

  @Get()
  @ApiOperation({
    summary:
      'List published portfolio items, optionally filtered by category slug',
  })
  findAll(@Query('category') category?: string) {
    return this.portfolioService.findAllPublished(category);
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get a published portfolio item by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.portfolioService.findBySlug(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a portfolio item (admin only)' })
  create(@Body() dto: CreatePortfolioItemDto) {
    return this.portfolioService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a portfolio item (admin only)' })
  update(@Param('id') id: string, @Body() dto: UpdatePortfolioItemDto) {
    return this.portfolioService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a portfolio item (admin only)' })
  remove(@Param('id') id: string) {
    return this.portfolioService.remove(id);
  }
}
