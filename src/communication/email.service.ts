import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as handlebars from 'handlebars';
import * as fs from 'fs-extra';
import { join } from 'path';

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);
  private readonly templatesDir = join('templates');

  constructor() {
    const smtpConfig: EmailConfig = {
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    };

    this.transporter = nodemailer.createTransport(smtpConfig);
  }

  async sendOTPEmail(to: string, otp: string, name: string): Promise<void> {
    const html = await this.compileTemplate('otp', { otp, name });

    const mailOptions = {
      from: process.env.SMTP_FROM || '"MyApp" <no-reply@myapp.com>',
      to,
      subject: 'Your OTP Code',
      html,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`OTP email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send OTP email to ${to}`, error.stack);
      throw error;
    }
  }

  async sendOnboardingEmail(to: string, name: string): Promise<void> {
    const html = await this.compileTemplate('onboarding', { name });

    const mailOptions = {
      from: process.env.SMTP_FROM || '"MyApp" <no-reply@myapp.com>',
      to,
      subject: 'Welcome to MyApp!',
      html,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Onboarding email sent to ${to}`);
    } catch (error) {
      this.logger.error(
        `Failed to send onboarding email to ${to}`,
        error.stack,
      );
      throw error;
    }
  }

  private async compileTemplate(
    templateName: string,
    context: any,
  ): Promise<string> {
    const templatePath = join(this.templatesDir, `${templateName}.hbs`);
    const templateContent = await fs.readFile(templatePath, 'utf8');
    const compiled = handlebars.compile(templateContent);
    return compiled(context);
  }
}
