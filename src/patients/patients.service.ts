import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from './entities/patient.entity';

@Injectable()
export class PatientsService {
  constructor(@InjectRepository(Patient) private repo: Repository<Patient>) {}

  async findByUserId(userId: string) {
    const p = await this.repo.findOne({ where: { userId } });
    if (!p) throw new NotFoundException('Patient profile not found');
    return p;
  }

  async upsertProfile(userId: string, data: Partial<Patient>) {
    const existing = await this.repo.findOne({ where: { userId } });
    if (existing) {
      return this.repo.save({ ...existing, ...data });
    }
    return this.repo.save(this.repo.create({ userId, ...data }));
  }

  async updateLocation(userId: string, lat: number, lng: number) {
    return this.upsertProfile(userId, {
      lat,
      lng,
      locationUpdatedAt: new Date(),
    } as any);
  }

  async ensurePatientProfile(userId: string) {
    const existing = await this.repo.findOne({ where: { userId } });
    if (!existing) {
      return this.repo.save(this.repo.create({ userId }));
    }
    return existing;
  }
}
