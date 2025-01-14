import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { SuperAdminService } from './super-admin.service';
import { SuperAdminAuthGuard } from '../guards/super-admin-auth.guard';
import { Public } from 'src/decorators/public.decorator';

@UseGuards(SuperAdminAuthGuard)
@Controller('super-admin')
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Public()
  @Post('login')
  signIn(@Body('email') email: string, @Body('password') password: string) {
    return this.superAdminService.signIn(email, password);
  }

  @Get()
  getSuperAdmin() {
    return 'Hello';
  }
}
