import { Body, Controller, Param, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from '../decorators/public.decorator';
import { Role } from '../constants/role';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login/:role')
  superAdminSignIn(
    @Body('email') email: string,
    @Body('password') password: string,
    @Param('role') role: Role,
  ) {
    switch (role) {
      case Role.SUPER_ADMIN:
        return this.authService.superAdminSignIn(email, password);
      case Role.VENDOR:
        return this.authService.vendorSignIn(email, password);
    }
  }
}
