import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from '../appointments/entities/appointment.entity';

export interface DoctorFeePaymentResult {
  appointmentId: string;
  amount: number;
  currency: string;
  paymentMode: string;
  status: string;
  message: string;
}

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Appointment) private appointments: Repository<Appointment>,
  ) {}

  async createDoctorFeePayment(
    appointmentId: string,
    paymentMode: 'online' | 'wallet',
  ): Promise<DoctorFeePaymentResult> {
    const appt = await this.appointments.findOne({
      where: { id: appointmentId },
      relations: { doctor: true },
    });
    if (!appt) throw new NotFoundException('Appointment not found');

    const fee = appt.doctor?.consultationFee ?? 0;

    // In production: create Razorpay order and return order_id for frontend SDK
    // For now: return payment metadata for frontend to handle
    return {
      appointmentId,
      amount: Number(fee),
      currency: 'INR',
      paymentMode,
      status: 'initiated',
      message: paymentMode === 'online'
        ? `Pay ₹${fee} online via UPI / Card / Net Banking`
        : `Pay ₹${fee} from wallet`,
    };
  }

  async confirmDoctorFeePayment(appointmentId: string): Promise<{ success: boolean }> {
    const appt = await this.appointments.findOne({ where: { id: appointmentId } });
    if (!appt) throw new NotFoundException('Appointment not found');
    appt.status = 'completed';
    await this.appointments.save(appt);
    return { success: true };
  }
}
