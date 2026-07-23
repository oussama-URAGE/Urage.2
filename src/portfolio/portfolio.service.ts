import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreatePortfolioItemDto,
  UpdatePortfolioItemDto,
} from './dto/portfolio.dto';

@Injectable()
export class PortfolioService {
  constructor(private prisma: PrismaService) {}

  findAllPublished(categorySlug?: string) {
    return this.prisma.portfolioItem.findMany({
      where: {
        published: true,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      },
      include: { category: true, media: true },
      orderBy: { order: 'asc' },
    });
  }

  async findBySlug(slug: string) {
    const item = await this.prisma.portfolioItem.findUnique({
      where: { slug },
      include: { category: true, media: true },
    });
    if (!item) throw new NotFoundException('Project not found.');
    return item;
  }

  create(dto: CreatePortfolioItemDto) {
    return this.prisma.portfolioItem.create({ data: dto });
  }

  async update(id: string, dto: UpdatePortfolioItemDto) {
    await this.ensureExists(id);
    return this.prisma.portfolioItem.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.portfolioItem.delete({ where: { id } });
    return { success: true };
  }

  private async ensureExists(id: string) {
    const item = await this.prisma.portfolioItem.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Project not found.');
  }
}
