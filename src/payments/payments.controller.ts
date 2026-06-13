import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly svc: PaymentsService) {}

  @Post('doctor-fee/initiate')
  @ApiOperation({ summary: 'Initiate doctor consultation fee payment after call' })
  initiateDoctorFee(
    @Body('appointmentId') appointmentId: string,
    @Body('paymentMode') paymentMode: 'online' | 'wallet',
  ) {
    return this.svc.createDoctorFeePayment(appointmentId, paymentMode ?? 'online');
  }

  @Post('doctor-fee/confirm')
  @ApiOperation({ summary: 'Confirm doctor fee payment received (after Razorpay callback)' })
  confirmDoctorFee(@Body('appointmentId') appointmentId: string) {
    return this.svc.confirmDoctorFeePayment(appointmentId);
  }
}
