import { IsEmail, IsString } from 'class-validator';

export class CreateVendorDto {
  @IsString()
  name: string;

  @IsString()
  phone: string;

  @IsString()
  address: string;

  @IsEmail()
  email: string;

  @IsString()
  password: string;
}
