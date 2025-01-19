import { Body, Controller, Param, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from '../decorators/public.decorator';
import { Role } from '../constants/role';
import { CustomerSignUpRequestDto } from './dto/customer-sign-up-request.dto';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login/:role')
  signIn(
    @Body('email') email: string,
    @Body('password') password: string,
    @Param('role') role: Role,
  ) {
    switch (role) {
      case Role.SUPER_ADMIN:
        return this.authService.superAdminSignIn(email, password);
      case Role.VENDOR:
        return this.authService.vendorSignIn(email, password);
      case Role.CUSTOMER:
        return this.authService.customerSignIn(email, password);
    }
  }

  @Post('signup/customer')
  signUp(@Body() body: CustomerSignUpRequestDto) {
    return this.authService.customerSignUp(body);
  }
}
