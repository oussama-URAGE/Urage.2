import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePricingPlanDto, UpdatePricingPlanDto } from './dto/pricing.dto';

@Injectable()
export class PricingService {
  constructor(private prisma: PrismaService) {}

  findAllPublished() {
    return this.prisma.pricingPlan.findMany({
      where: { published: true },
      orderBy: { order: 'asc' },
    });
  }

  create(dto: CreatePricingPlanDto) {
    return this.prisma.pricingPlan.create({ data: dto });
  }

  async update(id: string, dto: UpdatePricingPlanDto) {
    await this.ensureExists(id);
    return this.prisma.pricingPlan.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.pricingPlan.delete({ where: { id } });
    return { success: true };
  }

  private async ensureExists(id: string) {
    const plan = await this.prisma.pricingPlan.findUnique({ where: { id } });
    if (!plan) throw new NotFoundException('Pricing plan not found.');
  }
}
