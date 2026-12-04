import { IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { MeasurementSource } from '@prisma/client';

export class CreateMeasurementDto {
  @IsString()
  @IsNotEmpty()
  deviceId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  idPseudo?: string | null;

  @IsOptional()
  @IsEnum(MeasurementSource)
  source?: MeasurementSource;
}

export class AbandonMeasurementDto {
  @IsString()
  @MaxLength(300)
  reason!: string;
}

export class ImportExternalRecordingDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  idPseudo!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  recordingId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  deviceCode?: string;
}

export class ImportTxtMeasurementDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  idPseudo!: string;

  @IsString()
  @IsNotEmpty()
  txtContent!: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  fsHz?: number;
}
