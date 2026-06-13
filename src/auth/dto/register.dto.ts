import {
  IsString,
  IsMobilePhone,
  IsEnum,
  IsOptional,
  IsEmail,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: '+919876543210' })
  @IsMobilePhone('en-IN')
  phone: string;

  @ApiProperty({ example: 'Ravi Kumar' })
  @IsString()
  fullName: string;

  @ApiProperty({ enum: ['patient', 'doctor', 'pharmacy'] })
  @IsEnum(['patient', 'doctor', 'pharmacy'])
  role: 'patient' | 'doctor' | 'pharmacy';

  @ApiPropertyOptional({ example: 'ravi@example.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ example: 'SecurePass@123', minLength: 8 })
  @IsString()
  @MinLength(8)
  @IsOptional()
  password?: string;
}
