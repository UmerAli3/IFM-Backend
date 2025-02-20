import { Module } from '@nestjs/common';
import { VendorsService } from './vendors.service';
import { VendorsController } from './vendors.controller';
import { FilesModule } from '../files/files.module';

@Module({
  controllers: [VendorsController],
  providers: [VendorsService],
  imports: [FilesModule],
})
export class VendorsModule {}
