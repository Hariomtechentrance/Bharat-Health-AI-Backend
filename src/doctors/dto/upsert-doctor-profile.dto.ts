import {
  IsString,
  IsNumber,
  IsArray,
  IsOptional,
  Min,
  Max,
  IsPositive,
  ArrayNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpsertDoctorProfileDto {
  @ApiProperty({ example: 'MH-12345' })
  @IsString()
  registrationNumber: string;

  @ApiProperty({ example: 'General Physician' })
  @IsString()
  specialization: string;

  @ApiProperty({ example: ['MBBS', 'MD'] })
  @IsArray()
  @ArrayNotEmpty()
  qualifications: string[];

  @ApiProperty({ example: 5 })
  @IsNumber()
  @Min(0)
  @Max(60)
  experienceYears: number;

  @ApiProperty({ example: 500 })
  @IsNumber()
  @IsPositive()
  consultationFee: number;

  @ApiProperty({ example: ['Hindi', 'English'] })
  @IsArray()
  languages: string[];

  @ApiPropertyOptional({ example: 'Expert in diabetes and hypertension.' })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiPropertyOptional({ example: 'City Care Clinic' })
  @IsString()
  @IsOptional()
  clinicName?: string;

  @ApiPropertyOptional({ example: '123 MG Road, Pune' })
  @IsString()
  @IsOptional()
  clinicAddress?: string;

  @ApiPropertyOptional({ example: 18.5204 })
  @IsNumber()
  @IsOptional()
  lat?: number;

  @ApiPropertyOptional({ example: 73.8567 })
  @IsNumber()
  @IsOptional()
  lng?: number;
}
