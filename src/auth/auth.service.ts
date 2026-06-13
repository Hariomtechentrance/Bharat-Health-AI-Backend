import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { RequestOtpDto, LoginWithOtpDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private jwt: JwtService,
  ) {}

  // Patient-only: send OTP, auto-create account if number is new
  async patientQuickLogin(phone: string): Promise<{ message: string; isNew: boolean }> {
    let user = await this.users.findOne({ where: { phone } });
    let isNew = false;
    if (!user) {
      user = this.users.create({ phone, fullName: 'Patient', role: 'patient' });
      await this.users.save(user);
      isNew = true;
    }
    await this.sendOtp({ phone });
    return {
      message: isNew ? 'Account created. OTP sent.' : 'OTP sent to your phone.',
      isNew,
    };
  }

  async register(dto: RegisterDto): Promise<{ message: string }> {
    const existing = await this.users.findOne({ where: { phone: dto.phone } });
    if (existing)
      throw new ConflictException('Phone number already registered');

    const user = this.users.create({
      phone: dto.phone,
      fullName: dto.fullName,
      role: dto.role,
      email: dto.email,
      passwordHash: dto.password
        ? await bcrypt.hash(dto.password, 12)
        : undefined,
    });
    await this.users.save(user);

    // Send OTP for verification
    await this.sendOtp({ phone: dto.phone });
    return { message: 'Registered successfully. OTP sent to your phone.' };
  }

  async sendOtp(dto: RequestOtpDto): Promise<{ message: string }> {
    const user = await this.users.findOne({ where: { phone: dto.phone } });
    if (!user) throw new BadRequestException('Phone number not registered');

    const otp = Math.floor(100_000 + Math.random() * 900_000).toString();
    user.otpCode = otp;
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min
    await this.users.save(user);

    // TODO: send via Twilio SMS
    // In development, OTP is logged to console
    console.log(`[DEV] OTP for ${dto.phone}: ${otp}`);

    return { message: 'OTP sent to your phone.' };
  }

  async loginWithOtp(
    dto: LoginWithOtpDto,
  ): Promise<{ accessToken: string; user: Partial<User> }> {
    const user = await this.users.findOne({ where: { phone: dto.phone } });

    if (
      !user ||
      user.otpCode !== dto.otp ||
      !user.otpExpiresAt ||
      user.otpExpiresAt < new Date()
    ) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    user.otpCode = null as unknown as string;
    user.otpExpiresAt = null as unknown as Date;
    user.isVerified = true;
    user.lastLogin = new Date();
    await this.users.save(user);

    return {
      accessToken: this.signToken(user),
      user: this.safeUser(user),
    };
  }

  async getProfile(userId: string): Promise<Partial<User>> {
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return this.safeUser(user);
  }

  private signToken(user: User): string {
    return this.jwt.sign({ sub: user.id, role: user.role });
  }

  private safeUser(u: User) {
    const { passwordHash, otpCode, otpExpiresAt, ...safe } = u;
    return safe;
  }
}
