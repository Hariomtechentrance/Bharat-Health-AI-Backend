import { Controller, Get, Put, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { PatientsService } from './patients.service';

@ApiTags('Patients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('patients')
export class PatientsController {
  constructor(private readonly svc: PatientsService) {}

  @Get('me')
  getMyProfile(@CurrentUser() user: User) {
    return this.svc.findByUserId(user.id);
  }

  @Put('me')
  updateMyProfile(@CurrentUser() user: User, @Body() body: any) {
    return this.svc.upsertProfile(user.id, body);
  }

  @Post('location')
  @ApiOperation({ summary: 'Update patient GPS location' })
  updateLocation(
    @CurrentUser() user: User,
    @Body() body: { lat: number; lng: number },
  ) {
    return this.svc.updateLocation(user.id, body.lat, body.lng);
  }
}
