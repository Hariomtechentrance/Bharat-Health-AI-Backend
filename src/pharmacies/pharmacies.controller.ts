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
import { PharmaciesService } from './pharmacies.service';
import { RegisterPharmacyDto } from './dto/register-pharmacy.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Pharmacies')
@Controller('pharmacies')
export class PharmaciesController {
  constructor(private readonly svc: PharmaciesService) {}

  // ── Static routes FIRST (before :id) ─────────────────────────

  @Get('nearby')
  @ApiOperation({ summary: 'Find open verified pharmacies near a coordinate' })
  @ApiQuery({ name: 'lat', required: true })
  @ApiQuery({ name: 'lng', required: true })
  @ApiQuery({ name: 'maxKm', required: false })
  findNearby(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
    @Query('maxKm') maxKm?: string,
  ) {
    return this.svc.findNearby(
      parseFloat(lat),
      parseFloat(lng),
      maxKm ? parseFloat(maxKm) : 10,
    );
  }

  @Post('me/register')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('pharmacy')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Register medical store profile' })
  register(@CurrentUser() user: User, @Body() dto: RegisterPharmacyDto) {
    return this.svc.register(user.id, dto);
  }

  @Get('me/profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('pharmacy')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my pharmacy profile' })
  getMyProfile(@CurrentUser() user: User) {
    return this.svc.findByUserId(user.id);
  }

  @Patch('me/profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('pharmacy')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update my pharmacy profile' })
  updateMyProfile(@CurrentUser() user: User, @Body() dto: Partial<RegisterPharmacyDto>) {
    return this.svc.upsertProfile(user.id, dto);
  }

  @Patch('me/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('pharmacy')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle open/closed status' })
  toggleOpen(@CurrentUser() user: User, @Body('isOpen') isOpen: boolean) {
    return this.svc.toggleOpen(user.id, isOpen);
  }

  @Get('admin/pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List pharmacies pending verification' })
  getPending() {
    return this.svc.getPending();
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all pharmacies (admin)' })
  getAllAdmin() {
    return this.svc.findAllAdmin();
  }

  // ── Parameterized routes LAST ─────────────────────────────────

  @Get(':id')
  @ApiOperation({ summary: 'Get pharmacy by ID' })
  findOne(@Param('id') id: string) {
    return this.svc.findById(id);
  }

  @Patch(':id/verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve or reject a pharmacy' })
  verify(@Param('id') id: string, @Body('approve') approve: boolean) {
    return this.svc.verify(id, approve);
  }
}
