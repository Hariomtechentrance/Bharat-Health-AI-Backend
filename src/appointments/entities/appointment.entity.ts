import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Patient } from '../../patients/entities/patient.entity';
import { Doctor } from '../../doctors/entities/doctor.entity';

export type ApptStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show';
export type ApptType = 'video' | 'chat' | 'in_person';

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Patient)
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @Column({ name: 'patient_id' })
  patientId: string;

  @ManyToOne(() => Doctor)
  @JoinColumn({ name: 'doctor_id' })
  doctor: Doctor;

  @Column({ name: 'doctor_id' })
  doctorId: string;

  @Column({ name: 'appointment_time', type: 'timestamptz' })
  appointmentTime: Date;

  @Column({ name: 'duration_min', type: 'smallint', default: 15 })
  durationMin: number;

  @Column({
    type: 'enum',
    enum: [
      'pending',
      'confirmed',
      'in_progress',
      'completed',
      'cancelled',
      'no_show',
    ],
    default: 'pending',
  })
  status: ApptStatus;

  @Column({
    type: 'enum',
    enum: ['video', 'chat', 'in_person'],
    default: 'video',
  })
  type: ApptType;

  @Column({ name: 'chief_complaint', nullable: true })
  chiefComplaint: string;

  @Column({ name: 'patient_notes', nullable: true })
  patientNotes: string;

  @Column({ name: 'doctor_notes', nullable: true })
  doctorNotes: string;

  @Column({ name: 'jitsi_room_id', unique: true, nullable: true })
  jitsiRoomId: string;

  @Column({ name: 'cancellation_reason', nullable: true })
  cancellationReason: string;

  @Column({ name: 'payment_id', nullable: true })
  paymentId: string;

  @Column({ name: 'started_at', type: 'timestamptz', nullable: true })
  startedAt: Date;

  @Column({ name: 'ended_at', type: 'timestamptz', nullable: true })
  endedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
