import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { FilesModule } from '../files/files.module';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService],
  imports: [FilesModule],
})
export class ProductsModule {}
