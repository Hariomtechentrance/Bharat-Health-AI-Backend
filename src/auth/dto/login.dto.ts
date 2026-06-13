import { IsString, IsMobilePhone } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RequestOtpDto {
  @ApiProperty({ example: '+919876543210' })
  @IsMobilePhone('en-IN')
  phone: string;
}

export class LoginWithOtpDto extends RequestOtpDto {
  @ApiProperty({ example: '123456' })
  @IsString()
  otp: string;
}
