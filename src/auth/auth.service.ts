import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Role } from '../constants/role';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { DbService } from '../db/db.service';
import * as bcrypt from 'bcrypt';
import { CustomerSignUpRequestDto } from './dto/customer-sign-up-request.dto';
import { Prisma } from '@prisma/client';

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

  async customerSignUp({ pass, ...body }: CustomerSignUpRequestDto) {
    try {
      const hashedPass = await bcrypt.hash(pass, 10);
      const customer = await this.dbService.customer.create({
        data: {
          ...body,
          password: hashedPass,
        },
      });
      const payload = {
        id: customer.id,
        sub: customer.displayName,
        email: customer.email,
        roles: Role.CUSTOMER,
      };
      return {
        ...payload,
        accessToken: await this.jwtService.signAsync(payload),
      };
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        // The .code property can be accessed in a type-safe manner
        if (e.code === 'P2002') {
          throw new BadRequestException('Email already exists');
        }
      }
      throw e;
    }
  }

  async customerSignIn(email: string, pass: string) {
    const customer = await this.dbService.customer.findUnique({
      where: {
        email,
      },
    });
    if (!customer) {
      throw new UnauthorizedException('Customer not found');
    }
    const isMatch = await bcrypt.compare(pass, customer.password);
    if (!isMatch) {
      throw new UnauthorizedException("Password doesn't match");
    }
    const payload = {
      id: customer.id,
      sub: customer.displayName,
      email: customer.email,
      roles: Role.CUSTOMER,
    };
    return {
      ...payload,
      accessToken: await this.jwtService.signAsync(payload),
    };
  }
}
