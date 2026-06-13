import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, Max, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterPharmacyDto {
  @ApiProperty() @IsString() @IsNotEmpty() storeName: string;
  @ApiProperty() @IsString() @IsNotEmpty() drugLicenseNumber: string;
  @ApiProperty() @IsString() @IsNotEmpty() ownerName: string;
  @ApiProperty() @IsString() @Length(10, 15) phone: string;
  @ApiPropertyOptional() @IsOptional() @IsString() email?: string;
  @ApiProperty() @IsString() @IsNotEmpty() address: string;
  @ApiProperty() @IsString() @IsNotEmpty() city: string;
  @ApiProperty() @IsString() @IsNotEmpty() state: string;
  @ApiProperty() @IsString() @Length(6, 6) pincode: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() lat?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() lng?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(1) @Max(50) deliveryRadiusKm?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() openingHours?: string;
}
