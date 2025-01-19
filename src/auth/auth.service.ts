import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Role } from '../constants/role';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { DbService } from '../db/db.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private configService: ConfigService,
    private jwtService: JwtService,
    private dbService: DbService,
  ) {}

  async superAdminSignIn(email: string, pass: string) {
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

  async vendorSignIn(email: string, pass: string) {
    const vendor = await this.dbService.vendor.findUnique({
      where: {
        email,
      },
    });
    if (!vendor) {
      throw new UnauthorizedException('Vendor not found');
    }
    const isMatch = await bcrypt.compare(pass, vendor.password);
    if (!isMatch) {
      throw new UnauthorizedException("Password doesn't match");
    }
    const payload = {
      id: vendor.id,
      sub: vendor.name,
      email: vendor.email,
      roles: Role.VENDOR,
    };
    return {
      ...payload,
      accessToken: await this.jwtService.signAsync(payload),
    };
  }
}
