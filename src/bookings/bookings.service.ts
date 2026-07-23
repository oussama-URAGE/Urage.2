import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { PaginationDto, paginationMeta } from '../common/dto/pagination.dto';

const NOTIFY_ADDRESS = process.env.CONTACT_NOTIFY_EMAIL ?? 'hello@urage.agency';

@Injectable()
export class BookingsService {
  constructor(
    private prisma: PrismaService,
    private mail: MailService,
  ) {}

  async create(dto: CreateBookingDto) {
    const booking = await this.prisma.booking.create({
      data: {
        name: dto.name,
        email: dto.email,
        scheduledAt: new Date(dto.scheduledAt),
        notes: dto.notes,
      },
    });

    const when = new Date(dto.scheduledAt).toLocaleString();

    await this.mail.send(
      dto.email,
      'Your call with URAGE is booked',
      `<p>Hi ${dto.name},</p><p>Your call is confirmed for <strong>${when}</strong>. We'll follow up with a link shortly before the call.</p>`,
    );

    await this.mail.send(
      NOTIFY_ADDRESS,
      `New booking: ${dto.name}`,
      `<p>${dto.name} (${dto.email}) booked a call for ${when}.</p>`,
    );

    return { success: true, id: booking.id };
  }

  async findAll(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [data, total] = await Promise.all([
      this.prisma.booking.findMany({
        orderBy: { scheduledAt: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.booking.count(),
    ]);

    return { data, meta: paginationMeta(total, page, limit) };
  }

  async updateStatus(id: string, dto: UpdateBookingStatusDto) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Booking not found.');
    return this.prisma.booking.update({
      where: { id },
      data: { status: dto.status },
    });
  }
}
