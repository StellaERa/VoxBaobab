import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class VoidPaymentDto {
  @ApiProperty({ description: 'Required — audited alongside the void action' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  reason: string;
}
