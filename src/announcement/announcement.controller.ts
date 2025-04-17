import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AnnouncementService } from './announcement.service';
import { SuperAdminAuthGuard } from 'src/guards/super-admin-auth.guard';
import {
  CreateAnnouncementDto,
  GetAnnouncementsDto,
  UpdateAnnouncementDto,
} from './dto/announcement.dto';

@Controller('announcement')
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) {}

  @Post()
  @UseGuards(SuperAdminAuthGuard)
  async createAnnouncement(@Body() body: CreateAnnouncementDto) {
    return this.announcementService.createAnnouncement(body);
  }

  @Get()
  async getAnnouncements(@Query() query: GetAnnouncementsDto) {
    const payload = {
      page: query.page,
      perPage: query.perPage,
      search: query.search,
      sortOrder: query.sortOrder,
      expired: query.expired,
      isActive: query.isActive,
      announcementId: query.announcementId,
      priority: query.priority,
    };
    return this.announcementService.getAnnouncements(payload);
  }
  @Patch(':id')
  @UseGuards(SuperAdminAuthGuard)
  async updateAnnouncement(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateAnnouncementDto,
  ) {
    return this.announcementService.updateAnnouncement(+id, body);
  }

  @Delete(':id')
  @UseGuards(SuperAdminAuthGuard)
  async deleteAnnouncement(@Param('id') id: string) {
    return this.announcementService.deleteAnnouncement(+id);
  }
}
