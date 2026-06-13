import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from './entities/doctor.entity';
import { DoctorAvailability } from './entities/doctor-availability.entity';
import { UpsertDoctorProfileDto } from './dto/upsert-doctor-profile.dto';
import { SetAvailabilityDto } from './dto/set-availability.dto';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectRepository(Doctor)
    private doctors: Repository<Doctor>,
    @InjectRepository(DoctorAvailability)
    private avail: Repository<DoctorAvailability>,
  ) {}

  // ── Public search ────────────────────────────────────────────
  findAll(specialization?: string, language?: string) {
    const qb = this.doctors
      .createQueryBuilder('d')
      .leftJoin('d.user', 'u')
      .addSelect(['u.fullName', 'u.phone'])
      .where("d.verification_status = 'verified'");

    if (specialization)
      qb.andWhere('d.specialization ILIKE :s', { s: `%${specialization}%` });
    if (language) qb.andWhere(':l = ANY(d.languages)', { l: language });

    return qb.orderBy('d.rating', 'DESC').getMany();
  }

  async findNearby(
    lat: number,
    lng: number,
    maxKm = 20,
    specialization?: string,
  ) {
    // Haversine distance in km using PostGIS-free SQL
    const qb = this.doctors
      .createQueryBuilder('d')
      .leftJoin('d.user', 'u')
      .addSelect(['u.fullName', 'u.phone'])
      .addSelect(
        `(6371 * acos(
          cos(radians(:lat)) * cos(radians(d.lat::float))
          * cos(radians(d.lng::float) - radians(:lng))
          + sin(radians(:lat)) * sin(radians(d.lat::float))
        ))`,
        'distance_km',
      )
      .where("d.verification_status = 'verified'")
      .andWhere('d.lat IS NOT NULL')
      .andWhere('d.lng IS NOT NULL')
      .andWhere(
        `(6371 * acos(
          cos(radians(:lat)) * cos(radians(d.lat::float))
          * cos(radians(d.lng::float) - radians(:lng))
          + sin(radians(:lat)) * sin(radians(d.lat::float))
        )) <= :maxKm`,
        { lat, lng, maxKm },
      )
      .setParameters({ lat, lng, maxKm });

    if (specialization)
      qb.andWhere('d.specialization ILIKE :s', { s: `%${specialization}%` });

    qb.orderBy('distance_km', 'ASC');

    const raw = await qb.getRawAndEntities();
    return raw.entities.map((doc, i) => ({
      ...doc,
      distanceKm: parseFloat(raw.raw[i]?.distance_km ?? '0'),
    }));
  }

  async findById(doctorId: string) {
    const doc = await this.doctors.findOne({
      where: { id: doctorId },
      relations: { user: true },
    });
    if (!doc) throw new NotFoundException('Doctor not found');
    return doc;
  }

  async findByUserId(userId: string) {
    return this.doctors.findOne({
      where: { userId },
      relations: { user: true },
    });
  }

  // ── Doctor self-management ────────────────────────────────────
  async upsertProfile(userId: string, dto: UpsertDoctorProfileDto) {
    let doc = await this.doctors.findOne({ where: { userId } });

    if (!doc) {
      // Check registration number uniqueness
      const exists = await this.doctors.findOne({
        where: { registrationNumber: dto.registrationNumber },
      });
      if (exists)
        throw new ConflictException('Registration number already in use');

      doc = this.doctors.create({ userId, ...dto });
    } else {
      Object.assign(doc, dto);
    }

    return this.doctors.save(doc);
  }

  async toggleOnlineStatus(userId: string, status: boolean) {
    const doc = await this.doctors.findOne({ where: { userId } });
    if (!doc) throw new NotFoundException('Doctor profile not found');
    doc.onlineStatus = status;
    return this.doctors.save(doc);
  }

  // ── Availability ─────────────────────────────────────────────
  async getAvailability(doctorId: string) {
    return this.avail.find({
      where: { doctorId, isActive: true },
      order: { dayOfWeek: 'ASC', startTime: 'ASC' },
    });
  }

  async setAvailability(userId: string, dto: SetAvailabilityDto) {
    const doc = await this.doctors.findOne({ where: { userId } });
    if (!doc) throw new NotFoundException('Complete your doctor profile first');

    // Replace all existing availability for this doctor
    await this.avail.delete({ doctorId: doc.id });

    const slots = dto.slots.map((s) =>
      this.avail.create({
        doctorId: doc.id,
        ...s,
        isActive: s.isActive ?? true,
      }),
    );
    return this.avail.save(slots);
  }

  // ── Admin actions ─────────────────────────────────────────────
  async verifyDoctor(
    doctorId: string,
    _adminId: string,
    approve: boolean,
    notes?: string,
  ) {
    const doc = await this.doctors.findOne({ where: { id: doctorId } });
    if (!doc) throw new NotFoundException();
    doc.verificationStatus = approve ? 'verified' : 'rejected';
    doc.verificationNotes = notes ?? null;
    return this.doctors.save(doc);
  }

  async getPendingVerifications() {
    return this.doctors.find({
      where: { verificationStatus: 'pending' },
      relations: { user: true },
    });
  }

  async findAllAdmin() {
    return this.doctors.find({
      relations: { user: true },
      order: { createdAt: 'DESC' },
    });
  }
}
