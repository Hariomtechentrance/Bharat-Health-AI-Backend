import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
} from '@nestjs/swagger';
import { DoctorsService } from './doctors.service';
import { UpsertDoctorProfileDto } from './dto/upsert-doctor-profile.dto';
import { SetAvailabilityDto } from './dto/set-availability.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Doctors')
@Controller('doctors')
export class DoctorsController {
  constructor(private readonly svc: DoctorsService) {}

  // ── Public ────────────────────────────────────────────────────
  @Get()
  @ApiOperation({ summary: 'Search verified doctors' })
  @ApiQuery({ name: 'specialization', required: false })
  @ApiQuery({ name: 'language', required: false })
  search(
    @Query('specialization') specialization?: string,
    @Query('language') language?: string,
  ) {
    return this.svc.findAll(specialization, language);
  }

  // IMPORTANT: static routes ('nearby', 'admin/pending', 'me/*') MUST come
  // before the parameterized ':id' route so NestJS doesn't capture them.
  @Get('nearby')
  @ApiOperation({ summary: 'Find verified doctors near a coordinate' })
  @ApiQuery({ name: 'lat', required: true })
  @ApiQuery({ name: 'lng', required: true })
  @ApiQuery({ name: 'maxKm', required: false })
  @ApiQuery({ name: 'specialization', required: false })
  findNearby(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
    @Query('maxKm') maxKm?: string,
    @Query('specialization') specialization?: string,
  ) {
    return this.svc.findNearby(
      parseFloat(lat),
      parseFloat(lng),
      maxKm ? parseFloat(maxKm) : 20,
      specialization,
    );
  }

  @Get('me/profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('doctor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my doctor profile' })
  getMyProfile(@CurrentUser() user: User) {
    return this.svc.findByUserId(user.id);
  }

  @Post('me/profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('doctor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create or update my doctor profile' })
  upsertProfile(
    @CurrentUser() user: User,
    @Body() dto: UpsertDoctorProfileDto,
  ) {
    return this.svc.upsertProfile(user.id, dto);
  }

  @Patch('me/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('doctor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle online / offline status' })
  toggleStatus(@CurrentUser() user: User, @Body('online') online: boolean) {
    return this.svc.toggleOnlineStatus(user.id, online);
  }

  @Post('me/availability')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('doctor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set weekly availability (replaces existing)' })
  setAvailability(@CurrentUser() user: User, @Body() dto: SetAvailabilityDto) {
    return this.svc.setAvailability(user.id, dto);
  }

  @Get('admin/pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List pending doctor verifications' })
  getPending() {
    return this.svc.getPendingVerifications();
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all doctors (admin)' })
  getAllAdmin() {
    return this.svc.findAllAdmin();
  }

  // ── Parameterized (must come AFTER all static routes) ─────────
  @Get(':id')
  @ApiOperation({ summary: 'Get doctor details by ID' })
  findOne(@Param('id') id: string) {
    return this.svc.findById(id);
  }

  @Get(':id/availability')
  @ApiOperation({ summary: "Get doctor's available time slots" })
  getAvailability(@Param('id') id: string) {
    return this.svc.getAvailability(id);
  }

  @Patch(':id/verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve or reject a doctor' })
  verify(
    @Param('id') id: string,
    @CurrentUser() admin: User,
    @Body('approve') approve: boolean,
    @Body('notes') notes?: string,
  ) {
    return this.svc.verifyDoctor(id, admin.id, approve, notes);
  }
}
