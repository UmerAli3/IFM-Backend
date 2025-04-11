import { Module } from '@nestjs/common';
import { WishlistController } from './wishlist.controller';
import { WishlistService } from './wishlist.service';
import { FilesModule } from 'src/files/files.module';

@Module({
  controllers: [WishlistController],
  providers: [WishlistService],
  imports: [FilesModule],
})
export class WishlistModule {}
