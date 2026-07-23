import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, paginationMeta } from '../common/dto/pagination.dto';
import { CreateBlogPostDto, UpdateBlogPostDto } from './dto/blog-post.dto';

@Injectable()
export class BlogService {
  constructor(private prisma: PrismaService) {}

  async findAllPublished(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const where = {
      published: true,
      ...(query.search
        ? { title: { contains: query.search, mode: 'insensitive' as const } }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.blogPost.findMany({
        where,
        include: { category: true },
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.blogPost.count({ where }),
    ]);

    return { data, meta: paginationMeta(total, page, limit) };
  }

  async findBySlug(slug: string) {
    const post = await this.prisma.blogPost.findUnique({
      where: { slug },
      include: { category: true },
    });
    if (!post || !post.published)
      throw new NotFoundException('Post not found.');
    return post;
  }

  create(dto: CreateBlogPostDto) {
    return this.prisma.blogPost.create({
      data: { ...dto, publishedAt: dto.published ? new Date() : null },
    });
  }

  async update(id: string, dto: UpdateBlogPostDto) {
    await this.ensureExists(id);
    return this.prisma.blogPost.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.blogPost.delete({ where: { id } });
    return { success: true };
  }

  private async ensureExists(id: string) {
    const post = await this.prisma.blogPost.findUnique({ where: { id } });
    if (!post) throw new NotFoundException('Post not found.');
  }
}
