import { IsUUID, IsOptional, IsString, IsIn, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty() @IsUUID() prescriptionId: string;
  @ApiProperty() @IsUUID() pharmacyId: string;
  @ApiPropertyOptional() @IsOptional() @IsString() deliveryAddress?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() deliveryLat?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() deliveryLng?: number;
  @ApiPropertyOptional() @IsOptional() @IsIn(['online', 'cash']) paymentMode?: 'online' | 'cash';
}

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: ['confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'] })
  @IsIn(['confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'])
  status: string;
}

export class PayOrderDto {
  @ApiProperty({ enum: ['online', 'cash'] })
  @IsIn(['online', 'cash'])
  paymentMode: 'online' | 'cash';

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  totalAmount?: number;
}
