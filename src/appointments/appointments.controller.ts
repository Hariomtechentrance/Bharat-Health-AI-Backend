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
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { AppointmentsService } from './appointments.service';
import { BookAppointmentDto } from './dto/book-appointment.dto';

@ApiTags('Appointments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly svc: AppointmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Book an appointment (patient only)' })
  book(@CurrentUser() user: User, @Body() dto: BookAppointmentDto) {
    return this.svc.bookAppointment(user.id, dto);
  }

  @Get('mine')
  @ApiOperation({ summary: 'Get my appointments (patient or doctor)' })
  getMine(@CurrentUser() user: User) {
    if (user.role === 'doctor') return this.svc.getDoctorAppointments(user.id);
    return this.svc.getPatientAppointments(user.id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update appointment status' })
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: any,
    @CurrentUser() user: User,
  ) {
    return this.svc.updateStatus(id, status, user.id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel an appointment' })
  cancel(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @CurrentUser() user: User,
  ) {
    return this.svc.cancel(id, reason, user.id);
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all appointments (admin)' })
  getAllAdmin() {
    return this.svc.findAllAdmin();
  }
}
