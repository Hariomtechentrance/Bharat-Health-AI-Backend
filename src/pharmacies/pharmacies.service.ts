import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pharmacy } from './entities/pharmacy.entity';
import { RegisterPharmacyDto } from './dto/register-pharmacy.dto';

@Injectable()
export class PharmaciesService {
  constructor(
    @InjectRepository(Pharmacy) private repo: Repository<Pharmacy>,
  ) {}

  async register(userId: string, dto: RegisterPharmacyDto) {
    const existing = await this.repo.findOne({
      where: { drugLicenseNumber: dto.drugLicenseNumber },
    });
    if (existing) throw new ConflictException('Drug license already registered');

    const pharmacy = this.repo.create({ userId, ...dto });
    return this.repo.save(pharmacy);
  }

  async findByUserId(userId: string) {
    return this.repo.findOne({ where: { userId }, relations: { user: true } });
  }

  async findNearby(lat: number, lng: number, maxKm = 10) {
    const qb = this.repo
      .createQueryBuilder('p')
      .leftJoin('p.user', 'u')
      .addSelect(['u.fullName', 'u.phone'])
      .addSelect(
        `(6371 * acos(
          cos(radians(:lat)) * cos(radians(p.lat::float))
          * cos(radians(p.lng::float) - radians(:lng))
          + sin(radians(:lat)) * sin(radians(p.lat::float))
        ))`,
        'distance_km',
      )
      .where("p.verification_status = 'verified'")
      .andWhere('p.lat IS NOT NULL')
      .andWhere('p.lng IS NOT NULL')
      .andWhere('p.is_open = true')
      .andWhere(
        `(6371 * acos(
          cos(radians(:lat)) * cos(radians(p.lat::float))
          * cos(radians(p.lng::float) - radians(:lng))
          + sin(radians(:lat)) * sin(radians(p.lat::float))
        )) <= :maxKm`,
        { lat, lng, maxKm },
      )
      .setParameters({ lat, lng, maxKm })
      .orderBy('distance_km', 'ASC');

    const raw = await qb.getRawAndEntities();
    return raw.entities.map((p, i) => ({
      ...p,
      distanceKm: parseFloat(raw.raw[i]?.distance_km ?? '0'),
    }));
  }

  async upsertProfile(userId: string, dto: Partial<RegisterPharmacyDto>) {
    const existing = await this.repo.findOne({ where: { userId } });
    if (!existing) throw new NotFoundException('Pharmacy not registered');
    Object.assign(existing, dto);
    return this.repo.save(existing);
  }

  async toggleOpen(userId: string, isOpen: boolean) {
    const p = await this.repo.findOne({ where: { userId } });
    if (!p) throw new NotFoundException('Pharmacy not found');
    p.isOpen = isOpen;
    return this.repo.save(p);
  }

  async findById(id: string) {
    const p = await this.repo.findOne({ where: { id }, relations: { user: true } });
    if (!p) throw new NotFoundException('Pharmacy not found');
    return p;
  }

  async getPending() {
    return this.repo.find({
      where: { verificationStatus: 'pending' },
      relations: { user: true },
    });
  }

  async verify(id: string, approve: boolean) {
    const p = await this.repo.findOne({ where: { id } });
    if (!p) throw new NotFoundException();
    p.verificationStatus = approve ? 'verified' : 'rejected';
    return this.repo.save(p);
  }

  async findAllAdmin() {
    return this.repo.find({
      relations: { user: true },
      order: { createdAt: 'DESC' },
    });
  }
}
