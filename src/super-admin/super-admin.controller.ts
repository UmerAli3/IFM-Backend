import { Controller, Get, UseGuards } from '@nestjs/common';
import { SuperAdminService } from './super-admin.service';
import { SuperAdminAuthGuard } from '../guards/super-admin-auth.guard';

@UseGuards(SuperAdminAuthGuard)
@Controller('super-admin')
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get()
  getSuperAdmin() {
    return 'Hello';
  }
}
