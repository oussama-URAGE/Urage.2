import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { CreateContactSubmissionDto } from './dto/create-contact-submission.dto';
import { PaginationDto, paginationMeta } from '../common/dto/pagination.dto';

const NOTIFY_ADDRESS = process.env.CONTACT_NOTIFY_EMAIL ?? 'hello@urage.agency';

@Injectable()
export class ContactService {
  constructor(
    private prisma: PrismaService,
    private mail: MailService,
  ) {}

  async create(dto: CreateContactSubmissionDto) {
    const submission = await this.prisma.contactSubmission.create({
      data: dto,
    });

    await this.mail.send(
      NOTIFY_ADDRESS,
      `New contact form submission from ${dto.name}`,
      `<p><strong>${dto.name}</strong> (${dto.email}) sent a message:</p><p>${dto.message}</p>` +
        (dto.company ? `<p>Company: ${dto.company}</p>` : '') +
        (dto.service ? `<p>Service: ${dto.service}</p>` : '') +
        (dto.budget ? `<p>Budget: ${dto.budget}</p>` : ''),
    );

    return { success: true, id: submission.id };
  }

  async findAll(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [data, total] = await Promise.all([
      this.prisma.contactSubmission.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.contactSubmission.count(),
    ]);

    return { data, meta: paginationMeta(total, page, limit) };
  }

  markHandled(id: string) {
    return this.prisma.contactSubmission.update({
      where: { id },
      data: { handled: true },
    });
  }
}
