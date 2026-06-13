import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { CreateOrderDto, PayOrderDto } from './dto/create-order.dto';
import { Patient } from '../patients/entities/patient.entity';
import { Pharmacy } from '../pharmacies/entities/pharmacy.entity';

const CASH_EXTRA_PER_KM = 5; // ₹5 per km extra for cash
const ONLINE_DISCOUNT_PERCENT = 5; // 5% discount for online

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private repo: Repository<Order>,
    @InjectRepository(Patient) private patients: Repository<Patient>,
    @InjectRepository(Pharmacy) private pharmacies: Repository<Pharmacy>,
  ) {}

  async create(patientUserId: string, dto: CreateOrderDto) {
    const patient = await this.patients.findOne({ where: { userId: patientUserId } });
    if (!patient) throw new NotFoundException('Patient profile not found');

    const pharmacy = await this.pharmacies.findOne({ where: { id: dto.pharmacyId } });
    if (!pharmacy) throw new NotFoundException('Pharmacy not found');
    if (pharmacy.verificationStatus !== 'verified')
      throw new BadRequestException('Pharmacy is not verified');

    let distanceKm: number | null = null;
    if (dto.deliveryLat && dto.deliveryLng && pharmacy.lat && pharmacy.lng) {
      distanceKm = this.haversineKm(
        dto.deliveryLat, dto.deliveryLng,
        Number(pharmacy.lat), Number(pharmacy.lng),
      );
    }

    const order = this.repo.create({
      patientId: patient.id,
      pharmacyId: dto.pharmacyId,
      prescriptionId: dto.prescriptionId,
      deliveryAddress: dto.deliveryAddress ?? null,
      deliveryLat: dto.deliveryLat ?? null,
      deliveryLng: dto.deliveryLng ?? null,
      distanceKm,
      paymentMode: dto.paymentMode ?? null,
    });
    return this.repo.save(order);
  }

  async findByPatient(patientUserId: string) {
    const patient = await this.patients.findOne({ where: { userId: patientUserId } });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return this.repo.find({
      where: { patientId: patient.id },
      relations: { pharmacy: true, prescription: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findByPharmacy(pharmacyUserId: string) {
    const pharmacy = await this.pharmacies.findOne({ where: { userId: pharmacyUserId } });
    if (!pharmacy) throw new NotFoundException('Pharmacy not found');
    return this.repo.find({
      where: { pharmacyId: pharmacy.id },
      relations: { patient: { user: true }, prescription: { medicines: true } },
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(id: string, status: string) {
    const order = await this.repo.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    order.status = status as any;
    return this.repo.save(order);
  }

  async initiatePayment(id: string, dto: PayOrderDto) {
    const order = await this.repo.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');

    order.paymentMode = dto.paymentMode;
    const base = dto.totalAmount ?? Number(order.totalAmount);

    if (dto.paymentMode === 'online') {
      order.discountAmount = parseFloat((base * ONLINE_DISCOUNT_PERCENT / 100).toFixed(2));
      order.totalAmount = parseFloat((base - order.discountAmount).toFixed(2));
      order.deliveryFee = 0;
    } else {
      const extraFee = order.distanceKm
        ? parseFloat((Number(order.distanceKm) * CASH_EXTRA_PER_KM).toFixed(2))
        : 20;
      order.deliveryFee = extraFee;
      order.totalAmount = parseFloat((base + extraFee).toFixed(2));
      order.discountAmount = 0;
    }

    return this.repo.save(order);
  }

  async markPaid(id: string) {
    const order = await this.repo.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    order.paymentStatus = 'paid';
    order.status = 'confirmed';
    return this.repo.save(order);
  }

  async findById(id: string) {
    const order = await this.repo.findOne({
      where: { id },
      relations: {
        patient: { user: true },
        pharmacy: true,
        prescription: { medicines: true },
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  private haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
  }

  private toRad(deg: number) {
    return (deg * Math.PI) / 180;
  }
}
