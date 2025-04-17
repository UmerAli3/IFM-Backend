import { Injectable, NotFoundException } from '@nestjs/common';
import {
  CreateAnnouncementDto,
  GetAnnouncementsDto,
  UpdateAnnouncementDto,
} from './dto/announcement.dto';
import { DbService } from 'src/db/db.service';
import { Priority, Prisma } from '@prisma/client';

@Injectable()
export class AnnouncementService {
  constructor(private dbService: DbService) {}

  async createAnnouncement(payload: CreateAnnouncementDto) {
    return this.dbService.announcement.create({
      data: {
        title: payload.title,
        content: payload.content,
        link: payload.link,
        isActive: payload.isActive ?? true,
        expirationDate: payload.expirationDate
          ? new Date(payload.expirationDate)
          : null,
        priority: payload.priority ?? Priority.MEDIUM,
      },
    });
  }

  async getAnnouncements(payload: GetAnnouncementsDto) {
    const whereCondition: Prisma.AnnouncementWhereInput = {};

    if (payload.isActive !== undefined) {
      whereCondition.isActive = payload.isActive;
    }
    if (payload.priority !== undefined) {
      whereCondition.priority = payload.priority;
    }
    if (payload.announcementId !== undefined) {
      whereCondition.id = payload.announcementId;
    }

    if (payload.expired !== undefined) {
      if (payload.expired) {
        whereCondition.expirationDate = {
          lt: new Date(),
          not: null,
        };
      } else {
        whereCondition.OR = [
          { expirationDate: { gt: new Date() } },
          { expirationDate: null },
        ];
      }
    }

    if (payload.search) {
      const searchConditions = [
        { title: { contains: payload.search } },
        { content: { contains: payload.search } },
      ];
      if (whereCondition.OR) {
        whereCondition.AND = [
          { OR: whereCondition.OR },
          { OR: searchConditions },
        ];
        delete whereCondition.OR;
      } else {
        whereCondition.OR = searchConditions;
      }
    }

    const orderBy: Prisma.AnnouncementOrderByWithRelationInput[] = [
      { priority: 'asc' },
      { createdAt: payload.sortOrder || 'desc' },
    ];

    const announcements = await this.dbService.announcement.findMany({
      where: whereCondition,
      orderBy: orderBy,
      take: payload.perPage,
      skip: payload.page < 1 ? 0 : (payload.page - 1) * payload.perPage,
    });

    return {
      data: announcements,
      total: await this.dbService.announcement.count({ where: whereCondition }),
      page: payload.page,
      perPage: payload.perPage,
    };
  }

  async updateAnnouncement(id: number, payload: UpdateAnnouncementDto) {
    const announcement = await this.dbService.announcement.findUnique({
      where: { id },
    });
    if (!announcement) {
      throw new NotFoundException('Announcement not found');
    }
    return this.dbService.announcement.update({
      where: { id },
      data: {
        title: payload.title,
        content: payload.content,
        link: payload.link,
        isActive: payload.isActive,
        expirationDate: payload.expirationDate
          ? new Date(payload.expirationDate)
          : undefined,
        priority: payload.priority,
      },
    });
  }

  async deleteAnnouncement(id: number) {
    const announcement = await this.dbService.announcement.findUnique({
      where: { id },
    });
    if (!announcement) {
      throw new NotFoundException('Announcement not found');
    }
    return this.dbService.announcement.delete({ where: { id } });
  }
}
