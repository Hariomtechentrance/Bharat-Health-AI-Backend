import {
  IsUUID,
  IsString,
  IsOptional,
  MaxLength,
  IsArray,
  ValidateNested,
  IsBoolean,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class MedicineDto {
  @ApiProperty({ example: 'Paracetamol' })
  @IsString()
  @MaxLength(200)
  medicineName: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  genericName?: string;

  @ApiProperty({ example: '500mg' })
  @IsString()
  @MaxLength(100)
  dosage: string;

  @ApiProperty({ example: 'Twice daily' })
  @IsString()
  @MaxLength(100)
  frequency: string;

  @ApiProperty({ example: '5 days' })
  @IsString()
  @MaxLength(100)
  duration: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  route?: string;

  @IsBoolean()
  @IsOptional()
  withFood?: boolean;

  @IsString()
  @IsOptional()
  instructions?: string;
}

export class CreatePrescriptionDto {
  @ApiProperty({ description: 'Appointment UUID' })
  @IsUUID()
  appointmentId: string;

  @ApiProperty({ example: 'Viral Upper Respiratory Tract Infection' })
  @IsString()
  @MaxLength(500)
  diagnosis: string;

  @IsString()
  @IsOptional()
  doctorAdvice?: string;

  @IsString()
  @IsOptional()
  followUpDate?: string;

  @ApiProperty({ type: [MedicineDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MedicineDto)
  medicines: MedicineDto[];

  @IsIn(['self', 'app_store'])
  @IsOptional()
  deliveryChoice?: 'self' | 'app_store';

  @IsUUID()
  @IsOptional()
  pharmacyId?: string;
}
