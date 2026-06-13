import {
  IsUUID,
  IsISO8601,
  IsEnum,
  IsString,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BookAppointmentDto {
  @ApiProperty({ description: 'Doctor profile UUID' })
  @IsUUID()
  doctorId: string;

  @ApiProperty({
    description: 'ISO 8601 datetime in UTC',
    example: '2026-06-15T10:00:00.000Z',
  })
  @IsISO8601()
  appointmentTime: string;

  @ApiProperty({ enum: ['video', 'chat', 'in_person'], default: 'video' })
  @IsEnum(['video', 'chat', 'in_person'])
  type: 'video' | 'chat' | 'in_person';

  @ApiProperty({ example: 'Fever and cough for 3 days' })
  @IsString()
  @MaxLength(500)
  chiefComplaint: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  patientNotes?: string;

  @ApiProperty({ description: 'Slot duration in minutes', example: 15 })
  @IsOptional()
  durationMin?: number;
}
