import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { EmailService } from './email.service';

@Module({
  controllers: [],
  providers: [EmailService],
  imports: [HttpModule],
  exports: [EmailService],
})
export class CommunicationModule {}
