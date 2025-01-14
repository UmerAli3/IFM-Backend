import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Role } from '../constants/role';

@Injectable()
export class SuperAdminService {
  constructor(
    private configService: ConfigService,
    private jwtService: JwtService,
  ) {}

  async signIn(email: string, pass: string) {
    const user = {
      name: await this.configService.get('SUPERADMIN_NAME'),
      email: await this.configService.get('SUPERADMIN_EMAIL'),
      password: await this.configService.get('SUPERADMIN_PASSWORD'),
    };
    if (user?.email !== email || user?.password !== pass) {
      throw new UnauthorizedException();
    }
    const payload = {
      sub: user.name,
      email: user.email,
      roles: Role.SUPER_ADMIN,
    };
    return {
      ...payload,
      accessToken: await this.jwtService.signAsync(payload),
    };
  }
}
