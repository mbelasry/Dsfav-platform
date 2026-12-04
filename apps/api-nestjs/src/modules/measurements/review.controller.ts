import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AlertStatus, UserRole } from '@prisma/client';
import { Roles } from '../../common/roles.decorator.js';
import { RolesGuard } from '../../common/roles.guard.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ImportExternalRecordingDto, ImportTxtMeasurementDto } from './measurements.dto.js';
import { MeasurementsService } from './measurements.service.js';

interface RequestWithUser {
  user: { sub: string; role: string };
}

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class MeasurementReviewController {
  constructor(private readonly measurements: MeasurementsService) {}

  @Get('queue')
  @Roles(UserRole.NURSE, UserRole.NEPHROLOGIST)
  getQueue(@Query('status') status?: AlertStatus, @Query('deviceId') deviceId?: string) {
    return this.measurements.getQueue(status, deviceId);
  }

  @Get('measurements/external-recordings')
  @Roles(UserRole.NURSE, UserRole.NEPHROLOGIST)
  listExternalRecordings(
    @Query('deviceCode') deviceCode?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : 20;
    return this.measurements.listExternalRecordings(
      deviceCode,
      Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 20,
    );
  }

  @Post('measurements/import-external')
  @Roles(UserRole.NURSE, UserRole.NEPHROLOGIST)
  @HttpCode(HttpStatus.CREATED)
  importExternal(
    @Body() dto: ImportExternalRecordingDto,
    @Req() request: RequestWithUser,
  ) {
    return this.measurements.importExternalRecording(dto, request.user);
  }

  @Post('measurements/import-txt')
  @Roles(UserRole.NURSE, UserRole.NEPHROLOGIST)
  @HttpCode(HttpStatus.CREATED)
  importTxt(
    @Body() dto: ImportTxtMeasurementDto,
    @Req() request: RequestWithUser,
  ) {
    return this.measurements.importTxtMeasurement(dto, request.user);
  }

  @Get('measurements/:id')
  @Roles(UserRole.NURSE, UserRole.NEPHROLOGIST)
  getDetail(@Param('id') id: string) {
    return this.measurements.getDetail(id);
  }
}
