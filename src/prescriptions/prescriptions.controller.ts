import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { PrescriptionsService } from './prescriptions.service';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';

@ApiTags('Prescriptions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(private readonly svc: PrescriptionsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('doctor')
  @ApiOperation({ summary: 'Create a prescription (doctor only)' })
  create(@CurrentUser() user: User, @Body() dto: CreatePrescriptionDto) {
    return this.svc.create(user.id, dto);
  }

  @Get('mine')
  @ApiOperation({
    summary: 'Get my prescriptions (patient) or issued prescriptions (doctor)',
  })
  getMine(@CurrentUser() user: User) {
    if (user.role === 'doctor') return this.svc.findByDoctor(user.id);
    return this.svc.findByPatient(user.id);
  }

  @Get('appointment/:appointmentId')
  @ApiOperation({ summary: 'Get prescription for a specific appointment' })
  getByAppointment(@Param('appointmentId') appointmentId: string) {
    return this.svc.findByAppointment(appointmentId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get prescription by ID' })
  getById(@Param('id') id: string) {
    return this.svc.findById(id);
  }

  @Patch(':id/invalidate')
  @UseGuards(RolesGuard)
  @Roles('doctor')
  @ApiOperation({ summary: 'Invalidate a prescription' })
  invalidate(@Param('id') id: string, @CurrentUser() user: User) {
    return this.svc.invalidate(id, user.id);
  }
}
