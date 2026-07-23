import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private readonly logger = new Logger('MailService');
  private resend: Resend | null;
  private fromAddress: string;

  constructor(private config: ConfigService) {
    const apiKey = process.env.RESEND_API_KEY;
    this.resend = apiKey ? new Resend(apiKey) : null;
    this.fromAddress = process.env.MAIL_FROM ?? 'URAGE <hello@urage.agency>';
  }

  async send(to: string, subject: string, html: string) {
    if (!this.resend) {
      this.logger.warn(
        `RESEND_API_KEY not set — skipping email send. Would have sent "${subject}" to ${to}.`,
      );
      return { skipped: true };
    }

    try {
      return await this.resend.emails.send({
        from: this.fromAddress,
        to,
        subject,
        html,
      });
    } catch (error) {
      this.logger.error('Failed to send email', error as Error);
      return { skipped: true, error: true };
    }
  }
}
