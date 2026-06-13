import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Prescription } from './prescription.entity';

@Entity('prescription_medicines')
export class PrescriptionMedicine {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Prescription, (p) => p.medicines, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'prescription_id' })
  prescription: Prescription;

  @Column({ name: 'prescription_id' })
  prescriptionId: string;

  @Column({ name: 'medicine_name', length: 200 })
  medicineName: string;

  @Column({
    name: 'generic_name',
    type: 'varchar',
    length: 200,
    nullable: true,
  })
  genericName: string | null;

  @Column({ length: 100 })
  dosage: string;

  @Column({ length: 100 })
  frequency: string;

  @Column({ length: 100 })
  duration: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  route: string | null;

  @Column({ name: 'with_food', type: 'boolean', nullable: true })
  withFood: boolean | null;

  @Column({ type: 'text', nullable: true })
  instructions: string | null;

  @Column({ name: 'sort_order', type: 'smallint', default: 0 })
  sortOrder: number;
}
