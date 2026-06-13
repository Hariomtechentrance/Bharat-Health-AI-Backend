import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { RequestOtpDto, LoginWithOtpDto } from './dto/login.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('patient/login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Patient quick-login — auto-creates account if new number' })
  patientQuickLogin(@Body('phone') phone: string) {
    return this.authService.patientQuickLogin(phone);
  }

  @Post('register')
  @ApiOperation({ summary: 'Register a new patient, doctor, or pharmacy' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('otp/request')
  @HttpCode(200)
  @ApiOperation({ summary: 'Request OTP for phone login' })
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.authService.sendOtp(dto);
  }

  @Post('otp/verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Login with OTP — returns JWT access token' })
  loginWithOtp(@Body() dto: LoginWithOtpDto) {
    return this.authService.loginWithOtp(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current logged-in user profile' })
  getMe(@CurrentUser() user: User) {
    return this.authService.getProfile(user.id);
  }
}
