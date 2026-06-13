import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderStatusDto, PayOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly svc: OrdersService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('patient')
  @ApiOperation({ summary: 'Place medicine order from prescription' })
  create(@CurrentUser() user: User, @Body() dto: CreateOrderDto) {
    return this.svc.create(user.id, dto);
  }

  @Get('mine')
  @ApiOperation({ summary: 'Get my orders (patient or pharmacy)' })
  getMine(@CurrentUser() user: User) {
    if (user.role === 'pharmacy') return this.svc.findByPharmacy(user.id);
    return this.svc.findByPatient(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  findOne(@Param('id') id: string) {
    return this.svc.findById(id);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('pharmacy')
  @ApiOperation({ summary: 'Update order status (pharmacy)' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.svc.updateStatus(id, dto.status);
  }

  @Patch(':id/pay')
  @UseGuards(RolesGuard)
  @Roles('patient')
  @ApiOperation({ summary: 'Initiate payment — choose online (5% off) or cash (distance fee)' })
  initiatePayment(@Param('id') id: string, @Body() dto: PayOrderDto) {
    return this.svc.initiatePayment(id, dto);
  }

  @Patch(':id/paid')
  @ApiOperation({ summary: 'Mark order as paid (webhook / manual confirm)' })
  markPaid(@Param('id') id: string) {
    return this.svc.markPaid(id);
  }
}
