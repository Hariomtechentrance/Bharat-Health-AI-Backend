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

export type PharmacyVerifyStatus = 'pending' | 'verified' | 'rejected' | 'suspended';

@Entity('pharmacies')
export class Pharmacy {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { eager: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'store_name', length: 200 })
  storeName: string;

  @Column({ name: 'drug_license_number', unique: true, length: 100 })
  drugLicenseNumber: string;

  @Column({ name: 'owner_name', length: 150 })
  ownerName: string;

  @Column({ length: 15 })
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ type: 'text' })
  address: string;

  @Column({ length: 100 })
  city: string;

  @Column({ length: 100 })
  state: string;

  @Column({ length: 10 })
  pincode: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  lat: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  lng: number | null;

  @Column({ name: 'delivery_radius_km', type: 'smallint', default: 5 })
  deliveryRadiusKm: number;

  @Column({ name: 'is_open', default: false })
  isOpen: boolean;

  @Column({ name: 'opening_hours', nullable: true })
  openingHours: string;

  @Column({
    name: 'verification_status',
    type: 'enum',
    enum: ['pending', 'verified', 'rejected', 'suspended'],
    default: 'pending',
  })
  verificationStatus: PharmacyVerifyStatus;

  @Column({ name: 'profile_photo_url', nullable: true })
  profilePhotoUrl: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
