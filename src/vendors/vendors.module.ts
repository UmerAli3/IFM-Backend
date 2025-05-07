import { Module } from '@nestjs/common';
import { VendorsService } from './vendors.service';
import { VendorsController } from './vendors.controller';
import { FilesModule } from '../files/files.module';
import { CommunicationModule } from '../communication/communication.module';

@Module({
  controllers: [VendorsController],
  providers: [VendorsService],
  imports: [FilesModule, CommunicationModule],
})
export class VendorsModule {}
