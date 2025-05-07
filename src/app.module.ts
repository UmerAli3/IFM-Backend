import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SuperAdminModule } from './super-admin/super-admin.module';
import { JwtModule } from '@nestjs/jwt';
import { DbModule } from './db/db.module';
import * as Joi from 'joi';
import { ConfigModule } from '@nestjs/config';
import { VendorsModule } from './vendors/vendors.module';
import { AuthModule } from './auth/auth.module';
import { FilesModule } from './files/files.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { UsersModule } from './users/users.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { AnnouncementModule } from './announcement/announcement.module';
import { PaymentModule } from './payment/payment.module';
import { HttpModule } from '@nestjs/axios';
import { CommunicationModule } from './communication/communication.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRES_IN: Joi.string().required(),
        SUPERADMIN_NAME: Joi.string().required(),
        SUPERADMIN_EMAIL: Joi.string().email().required(),
        SUPERADMIN_PASSWORD: Joi.string().required(),
        AWS_S3_BUCKET_NAME: Joi.string().required(),
        AWS_REGION: Joi.string().required(),
        AWS_ACCESS_KEY_ID: Joi.string().required(),
        AWS_SECRET_ACCESS_KEY: Joi.string().required(),
        MERCHANT_ID: Joi.string().required(),
        SIMPAISA_SECURITY_KEY: Joi.string().required(),
        SIMPAISA_BASE_URL: Joi.string().required(),
        SIMPAISA_REDIRECT_URL: Joi.string().required(),
        VENDOR_PAYOUT_COMMISSION: Joi.number().required(),
        SMTP_HOST: Joi.string().required(),
        SMTP_PORT: Joi.string().required(),
        SMTP_USER: Joi.string().required(),
        SMTP_PASS: Joi.string().required(),
        SMTP_SECURE: Joi.string().required(),
      }),
    }),
    DbModule,
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: {
        expiresIn: process.env.JWT_EXPIRES_IN,
      },
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    CommunicationModule,
    SuperAdminModule,
    VendorsModule,
    AuthModule,
    FilesModule,
    ProductsModule,
    OrdersModule,
    UsersModule,
    WishlistModule,
    AnnouncementModule,
    PaymentModule,
    HttpModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
