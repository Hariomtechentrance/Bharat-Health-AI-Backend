import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Prescription } from './entities/prescription.entity';
import { PrescriptionMedicine } from './entities/prescription-medicine.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { Patient } from '../patients/entities/patient.entity';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';

@Injectable()
export class PrescriptionsService {
  constructor(
    @InjectRepository(Prescription) private repo: Repository<Prescription>,
    @InjectRepository(PrescriptionMedicine)
    private medRepo: Repository<PrescriptionMedicine>,
    @InjectRepository(Doctor) private doctors: Repository<Doctor>,
    @InjectRepository(Patient) private patients: Repository<Patient>,
  ) {}

  async create(doctorUserId: string, dto: CreatePrescriptionDto) {
    const doctor = await this.doctors.findOne({
      where: { userId: doctorUserId },
    });
    if (!doctor) throw new NotFoundException('Doctor profile not found');

    // Derive patientId from the appointment — look up who the appointment belongs to
    // We store both patientId and doctorId on the Rx directly for quick queries
    // The appointmentId FK handles the link; derive patientId from appointment
    // For simplicity, get the patient profile linked to the appointment
    // (AppointmentsRepo not injected here — use a raw query via repo manager)
    const apptResult = await this.repo.manager.query(
      'SELECT patient_id FROM appointments WHERE id = $1',
      [dto.appointmentId],
    );

    if (!apptResult.length)
      throw new NotFoundException('Appointment not found');
    const patientId = apptResult[0].patient_id;

    const rx = this.repo.create({
      appointmentId: dto.appointmentId,
      doctorId: doctor.id,
      patientId,
      diagnosis: dto.diagnosis,
      doctorAdvice: dto.doctorAdvice ?? null,
      followUpDate: dto.followUpDate ?? null,
      deliveryChoice: dto.deliveryChoice ?? null,
      pharmacyId: dto.pharmacyId ?? null,
      medicines: dto.medicines.map((m, i) =>
        this.medRepo.create({
          medicineName: m.medicineName,
          genericName: m.genericName ?? null,
          dosage: m.dosage,
          frequency: m.frequency,
          duration: m.duration,
          route: m.route ?? null,
          withFood: m.withFood ?? null,
          instructions: m.instructions ?? null,
          sortOrder: i,
        }),
      ),
    });

    return this.repo.save(rx);
  }

  async findByAppointment(appointmentId: string) {
    return this.repo.findOne({
      where: { appointmentId },
      relations: { medicines: true, doctor: { user: true } },
    });
  }

  async findByPatient(patientUserId: string) {
    const patient = await this.patients.findOne({
      where: { userId: patientUserId },
    });
    if (!patient) throw new NotFoundException('Patient profile not found');

    return this.repo.find({
      where: { patientId: patient.id },
      relations: { medicines: true, doctor: { user: true }, appointment: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findByDoctor(doctorUserId: string) {
    const doctor = await this.doctors.findOne({
      where: { userId: doctorUserId },
    });
    if (!doctor) throw new NotFoundException('Doctor profile not found');

    return this.repo.find({
      where: { doctorId: doctor.id },
      relations: {
        medicines: true,
        patient: { user: true },
        appointment: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string) {
    const rx = await this.repo.findOne({
      where: { id },
      relations: {
        medicines: true,
        doctor: { user: true },
        patient: { user: true },
        appointment: true,
      },
    });
    if (!rx) throw new NotFoundException('Prescription not found');
    return rx;
  }

  async invalidate(id: string, doctorUserId: string) {
    const doctor = await this.doctors.findOne({
      where: { userId: doctorUserId },
    });
    if (!doctor) throw new ForbiddenException();
    const rx = await this.repo.findOne({ where: { id } });
    if (!rx) throw new NotFoundException();
    if (rx.doctorId !== doctor.id)
      throw new ForbiddenException('Not your prescription');
    rx.isValid = false;
    return this.repo.save(rx);
  }
}
