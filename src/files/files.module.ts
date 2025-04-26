import { Module } from '@nestjs/common';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { S3SyncService } from './s3-sync.service';

@Module({
  controllers: [FilesController],
  providers: [FilesService, S3SyncService],
  exports: [FilesService],
})
export class FilesModule {}
