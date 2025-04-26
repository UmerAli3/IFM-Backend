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
import { Prisma, Status } from '@prisma/client';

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
      throw new UnauthorizedException('Vendor not found with this email');
    }
    if (vendor.status !== Status.ACTIVE) {
      throw new UnauthorizedException('Vendor is not active');
    }
    const isMatch = await bcrypt.compare(pass, vendor.password);
    if (!isMatch) {
      throw new UnauthorizedException("Password doesn't match");
    }
    await this.dbService.vendor.update({
      where: {
        id: vendor.id,
      },
      data: {
        lastLoginAt: new Date(),
      },
    });
    const payload = {
      id: vendor.id,
      sub: vendor.name,
      email: vendor.email,
      roles: Role.VENDOR,
      lastLoginAt: vendor.lastLoginAt,
    };
    return {
      ...payload,
      accessToken: await this.jwtService.signAsync(payload),
    };
  }

  async customerSignUp({ password, ...body }: CustomerSignUpRequestDto) {
    try {
      const hashedPass = await bcrypt.hash(password, 10);
      const customer = await this.dbService.customer.create({
        data: {
          displayName: body.firstName,
          firstName: body.firstName,
          lastName: body.lastName,
          dateOfBirthDay: body.dateOfBirthDay,
          dateOfBirthMonth: body.dateOfBirthMonth,
          dateOfBirthYear: body.dateOfBirthYear,
          email: body.email,
          password: hashedPass,
          phone: body.mobileNumber,
          addresses: {
            create: {
              city: body.city,
              nearestLandmark: body.nearestLandmark,
              address: body.completeAddress,
              phone: body.mobileNumber,
            },
          },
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
