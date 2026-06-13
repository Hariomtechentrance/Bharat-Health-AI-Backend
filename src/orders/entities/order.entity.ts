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
import { Pharmacy } from '../../pharmacies/entities/pharmacy.entity';
import { Prescription } from '../../prescriptions/entities/prescription.entity';

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type PaymentMode = 'online' | 'cash';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Patient, { eager: false })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @Column({ name: 'patient_id' })
  patientId: string;

  @ManyToOne(() => Pharmacy, { eager: false })
  @JoinColumn({ name: 'pharmacy_id' })
  pharmacy: Pharmacy;

  @Column({ name: 'pharmacy_id' })
  pharmacyId: string;

  @ManyToOne(() => Prescription, { eager: false })
  @JoinColumn({ name: 'prescription_id' })
  prescription: Prescription;

  @Column({ name: 'prescription_id' })
  prescriptionId: string;

  @Column({
    name: 'status',
    type: 'enum',
    enum: ['placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'placed',
  })
  status: OrderStatus;

  @Column({ name: 'total_amount', type: 'numeric', precision: 10, scale: 2, default: 0 })
  totalAmount: number;

  @Column({ name: 'delivery_fee', type: 'numeric', precision: 10, scale: 2, default: 0 })
  deliveryFee: number;

  @Column({ name: 'discount_amount', type: 'numeric', precision: 10, scale: 2, default: 0 })
  discountAmount: number;

  @Column({
    name: 'payment_mode',
    type: 'enum',
    enum: ['online', 'cash'],
    nullable: true,
  })
  paymentMode: PaymentMode | null;

  @Column({
    name: 'payment_status',
    type: 'enum',
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  })
  paymentStatus: PaymentStatus;

  @Column({ name: 'delivery_address', type: 'text', nullable: true })
  deliveryAddress: string | null;

  @Column({ name: 'delivery_lat', type: 'decimal', precision: 10, scale: 7, nullable: true })
  deliveryLat: number | null;

  @Column({ name: 'delivery_lng', type: 'decimal', precision: 10, scale: 7, nullable: true })
  deliveryLng: number | null;

  @Column({ name: 'distance_km', type: 'decimal', precision: 6, scale: 2, nullable: true })
  distanceKm: number | null;

  @Column({ name: 'notes', type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
