import { IsString } from 'class-validator';

export class CustomerSignUpRequestDto {
  @IsString()
  displayName: string;

  @IsString()
  phone: string;

  @IsString()
  email: string;

  @IsString()
  pass: string;
}
