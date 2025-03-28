import { DeliveryHandling, Status } from '@prisma/client';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateVendorDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  hasLocalPickups?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({
    each: true,
  })
  @Type(() => VendorOperatingHour)
  operatingHours?: PrismaJson.VendorOperatingHours;

  @IsOptional()
  @IsString()
  story?: string;

  @IsOptional()
  @IsString()
  instagramUrl?: string;

  @IsOptional()
  @IsString()
  locateUrl?: string;

  @IsOptional()
  @IsNumber()
  mapLat?: number;

  @IsOptional()
  @IsNumber()
  mapLng?: number;

  @IsOptional()
  @IsString()
  mapEmbedCode?: string;

  @IsOptional()
  @IsEnum(DeliveryHandling)
  deliveryHandling?: DeliveryHandling;

  @IsOptional()
  @IsString()
  @MinLength(6, { message: `Password must be at least 6 characters` })
  password?: string;

  @IsOptional()
  @IsBoolean()
  acceptedTerms?: boolean;
}

class VendorOperatingHour {
  @IsString()
  day: string;

  @IsString()
  startTime: string;

  @IsString()
  endTime: string;
}
