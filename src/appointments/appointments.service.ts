import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuid } from 'uuid';
import { Appointment } from './entities/appointment.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { BookAppointmentDto } from './dto/book-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment) private repo: Repository<Appointment>,
    @InjectRepository(Patient) private patients: Repository<Patient>,
    @InjectRepository(Doctor) private doctors: Repository<Doctor>,
  ) {}

  private async resolvePatientId(userId: string): Promise<string> {
    let patient = await this.patients.findOne({ where: { userId } });
    if (!patient) {
      // Auto-create a minimal patient profile for quick-login users
      patient = await this.patients.save(this.patients.create({ userId }));
    }
    return patient.id;
  }

  private async resolveDoctorId(userId: string): Promise<string> {
    const doctor = await this.doctors.findOne({ where: { userId } });
    if (!doctor) throw new NotFoundException('Doctor profile not found');
    return doctor.id;
  }

  async bookAppointment(userIdOfPatient: string, dto: BookAppointmentDto) {
    const patientId = await this.resolvePatientId(userIdOfPatient);

    // Verify doctor exists and is verified
    const doctor = await this.doctors.findOne({ where: { id: dto.doctorId } });
    if (!doctor) throw new NotFoundException('Doctor not found');
    if (doctor.verificationStatus !== 'verified')
      throw new BadRequestException('This doctor is not yet verified');

    const appt = this.repo.create({
      patientId,
      doctorId: dto.doctorId,
      appointmentTime: new Date(dto.appointmentTime),
      type: dto.type,
      chiefComplaint: dto.chiefComplaint,
      patientNotes: dto.patientNotes,
      durationMin: (dto.durationMin ?? doctor.consultationFee) ? 15 : 15,
      status: 'pending',
      jitsiRoomId: `bhai-${uuid()}`,
    });
    return this.repo.save(appt);
  }

  async getPatientAppointments(userIdOfPatient: string) {
    const patientId = await this.resolvePatientId(userIdOfPatient);
    return this.repo.find({
      where: { patientId },
      relations: { doctor: { user: true } },
      order: { appointmentTime: 'DESC' },
    });
  }

  async getDoctorAppointments(userIdOfDoctor: string) {
    const doctorId = await this.resolveDoctorId(userIdOfDoctor);
    return this.repo.find({
      where: { doctorId },
      relations: { patient: { user: true } },
      order: { appointmentTime: 'ASC' },
    });
  }

  async updateStatus(
    id: string,
    status: Appointment['status'],
    _userId: string,
  ) {
    const appt = await this.repo.findOne({ where: { id } });
    if (!appt) throw new NotFoundException('Appointment not found');
    appt.status = status;
    if (status === 'in_progress') appt.startedAt = new Date();
    if (status === 'completed') appt.endedAt = new Date();
    return this.repo.save(appt);
  }

  async cancel(id: string, reason: string, _userId: string) {
    const appt = await this.repo.findOne({ where: { id } });
    if (!appt) throw new NotFoundException('Appointment not found');
    appt.status = 'cancelled';
    appt.cancellationReason = reason;
    return this.repo.save(appt);
  }

  async findAllAdmin() {
    return this.repo.find({
      relations: { patient: { user: true }, doctor: { user: true } },
      order: { appointmentTime: 'DESC' },
    });
  }
}
