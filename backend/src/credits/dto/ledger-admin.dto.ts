import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  NotEquals,
} from 'class-validator';
import { IsCurrencyCode } from '../../common/currency-code.decorator';
import { MAX_MINOR_UNITS } from '../../payments/utils/minor-units';
import { transformCurrencyCode } from '../../common/currency-code';
import { IsStellarPublicKey } from './stellar-public-key.validator';
import { LedgerAccountKind } from '../enums/ledger-account-kind.enum';

export class CreateLedgerAccountDto {
  @ApiProperty({ enum: LedgerAccountKind })
  @IsEnum(LedgerAccountKind)
  kind: LedgerAccountKind;

  @ApiPropertyOptional({
    description:
      'The user / hub / referrer this account belongs to. Omit for the ' +
      'singleton system accounts (TREASURY, REVENUE, PLATFORM_FEE).',
  })
  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @Transform(transformCurrencyCode)
  @IsString()
  @IsCurrencyCode()
  currency?: string;

  @ApiPropertyOptional({
    description:
      'How far below zero a charge may take this account, in minor units. ' +
      'Only meaningful for USER accounts.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_MINOR_UNITS)
  overdraftLimit?: number;

  @ApiPropertyOptional({
    description:
      'Where this balance goes when settled off-platform. Setting one is ' +
      'what makes the account eligible for a NET_PAYABLE settlement batch.',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @IsStellarPublicKey()
  externalPayoutAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  label?: string;
}

export class UpdateLedgerAccountDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_MINOR_UNITS)
  overdraftLimit?: number;

  @ApiPropertyOptional({
    description: 'Pass an empty string to clear the payout address.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  @IsStellarPublicKey()
  externalPayoutAddress?: string;

  @ApiPropertyOptional({
    description: 'A frozen account rejects debits but still accepts credits.',
  })
  @IsOptional()
  @IsBoolean()
  frozen?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  label?: string;
}

export class AdjustCreditsDto {
  @ApiProperty()
  @IsUUID()
  userId: string;

  @ApiProperty({
    description:
      'Minor units. Positive credits the member, negative debits them. ' +
      'Posted as a new ADJUSTMENT transaction — nothing already in the ' +
      'ledger is ever edited.',
    example: -500,
  })
  @IsInt()
  @NotEquals(0)
  @Min(-MAX_MINOR_UNITS)
  @Max(MAX_MINOR_UNITS)
  delta: number;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @Transform(transformCurrencyCode)
  @IsString()
  @IsCurrencyCode()
  currency?: string;

  @ApiProperty({ description: 'Natural key making this adjustment idempotent' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  reference: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  reason: string;
}

export class AttachSplitConfigDto {
  @ApiProperty()
  @IsUUID()
  splitConfigId: string;
}

export class AbandonSettlementBatchDto {
  @ApiProperty({
    description:
      'Why this batch is being given up on — recorded on the batch and on ' +
      'every payout it fails.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  reason: string;
}

export class CreateSettlementBatchDto {
  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @Transform(transformCurrencyCode)
  @IsString()
  @IsCurrencyCode()
  currency?: string;

  @ApiPropertyOptional({
    description:
      'Name of a RevenueSplitConfig. Supplied: the batch distributes the ' +
      'revenue account across that config. Omitted: the batch nets each ' +
      'payable account and pays its own address.',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  splitConfigName?: string;
}
