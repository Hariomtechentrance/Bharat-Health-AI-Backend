import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Appointment } from '../../appointments/entities/appointment.entity';
import { Doctor } from '../../doctors/entities/doctor.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { PrescriptionMedicine } from './prescription-medicine.entity';

@Entity('prescriptions')
export class Prescription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Appointment, { eager: false })
  @JoinColumn({ name: 'appointment_id' })
  appointment: Appointment;

  @Column({ name: 'appointment_id' })
  appointmentId: string;

  @ManyToOne(() => Doctor, { eager: false })
  @JoinColumn({ name: 'doctor_id' })
  doctor: Doctor;

  @Column({ name: 'doctor_id' })
  doctorId: string;

  @ManyToOne(() => Patient, { eager: false })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @Column({ name: 'patient_id' })
  patientId: string;

  @Column({ type: 'text' })
  diagnosis: string;

  @Column({ name: 'doctor_advice', type: 'text', nullable: true })
  doctorAdvice: string | null;

  @Column({ name: 'follow_up_date', type: 'date', nullable: true })
  followUpDate: string | null;

  @Column({ name: 'is_valid', default: true })
  isValid: boolean;

  @Column({ name: 'valid_until', type: 'date', nullable: true })
  validUntil: string | null;

  @Column({ name: 'pdf_url', type: 'text', nullable: true })
  pdfUrl: string | null;

  @Column({
    name: 'delivery_choice',
    type: 'enum',
    enum: ['self', 'app_store'],
    nullable: true,
  })
  deliveryChoice: 'self' | 'app_store' | null;

  @Column({ name: 'pharmacy_id', type: 'uuid', nullable: true })
  pharmacyId: string | null;

  @OneToMany(() => PrescriptionMedicine, (m) => m.prescription, {
    cascade: true,
    eager: true,
  })
  medicines: PrescriptionMedicine[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
