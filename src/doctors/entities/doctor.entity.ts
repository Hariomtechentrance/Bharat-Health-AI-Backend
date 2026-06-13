import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export type VerifyStatus = 'pending' | 'verified' | 'rejected' | 'suspended';

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { eager: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'registration_number', unique: true, length: 50 })
  registrationNumber: string;

  @Column({ length: 100 })
  specialization: string;

  @Column({ type: 'text', array: true, default: '{}' })
  qualifications: string[];

  @Column({ name: 'experience_years', type: 'smallint', default: 0 })
  experienceYears: number;

  @Column({
    name: 'consultation_fee',
    type: 'numeric',
    precision: 10,
    scale: 2,
  })
  consultationFee: number;

  @Column({ type: 'text', array: true, default: '{"Hindi","English"}' })
  languages: string[];

  @Column({
    name: 'verification_status',
    type: 'enum',
    enum: ['pending', 'verified', 'rejected', 'suspended'],
    default: 'pending',
  })
  verificationStatus: VerifyStatus;

  @Column({ name: 'verification_notes', type: 'text', nullable: true })
  verificationNotes: string | null;

  @Column({ name: 'online_status', default: false })
  onlineStatus: boolean;

  @Column({ type: 'numeric', precision: 3, scale: 2, default: 0 })
  rating: number;

  @Column({ name: 'total_consultations', default: 0 })
  totalConsultations: number;

  @Column({ name: 'profile_photo_url', nullable: true })
  profilePhotoUrl: string;

  @Column({
    name: 'certificate_urls',
    type: 'text',
    array: true,
    default: '{}',
  })
  certificateUrls: string[];

  @Column({ nullable: true })
  bio: string;

  @Column({ name: 'clinic_name', nullable: true, length: 200 })
  clinicName: string;

  @Column({ name: 'clinic_address', nullable: true })
  clinicAddress: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  lat: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  lng: number | null;

  @Column({ name: 'is_available_for_call', default: false })
  isAvailableForCall: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
