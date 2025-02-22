import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CustomerSignUpRequestDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsString()
  @IsNotEmpty()
  dateOfBirthDay: string;

  @IsString()
  @IsNotEmpty()
  dateOfBirthMonth: string;

  @IsString()
  @IsNotEmpty()
  dateOfBirthYear: string;

  @IsString()
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsOptional()
  @IsString()
  nearestLandmark?: string;

  @IsString()
  @IsNotEmpty()
  completeAddress: string;

  @IsString()
  @IsNotEmpty()
  mobileNumber: string;

  @IsBoolean()
  rememberAccountDetails: boolean;

  @IsBoolean()
  emailMeWithNewsAndOffers: boolean;
}
