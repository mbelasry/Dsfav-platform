import { Module, Controller, Post, Get, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { HealthController } from './health/health.controller.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { PatientsModule } from './modules/patients/patients.module.js';
import { PrismaModule } from './common/prisma.module.js';
import { RolesGuard } from './common/roles.guard.js';
import { Roles } from './common/roles.decorator.js';
import { JwtAuthGuard } from './modules/auth/jwt-auth.guard.js';

// Canonical §10 authorization stubs for skeleton v1 modules

@Module({
  imports: [AuthModule],
  controllers: [],
  providers: [RolesGuard],
  exports: [],
})
export class MeasurementsModule {}

@Controller('bench/sessions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BenchPlaceholderController {
  @Post()
  @Roles(UserRole.INTERN)
  create() {
    return { status: 'CREATED' };
  }

  @Get()
  @Roles(UserRole.INTERN, UserRole.NEPHROLOGIST)
  findAll() {
    return [];
  }
}

@Module({
  imports: [AuthModule],
  controllers: [BenchPlaceholderController],
  providers: [RolesGuard],
  exports: [],
})
export class BenchModule {}

@Controller('devices')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DevicesPlaceholderController {
  @Get()
  @Roles(UserRole.NURSE, UserRole.NEPHROLOGIST, UserRole.ADMIN)
  findAll() {
    return [];
  }

  @Post(':id/calibration')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  calibrate() {
    return { status: 'CALIBRATION_STARTED' };
  }
}

@Module({
  imports: [AuthModule],
  controllers: [DevicesPlaceholderController],
  providers: [RolesGuard],
  exports: [],
})
export class DevicesModule {}

@Controller('config')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ConfigPlaceholderController {
  @Post('versions/:id/publish')
  @Roles(UserRole.NEPHROLOGIST)
  @HttpCode(HttpStatus.OK)
  publish() {
    return { status: 'ACTIVE' };
  }
}

@Module({
  imports: [AuthModule],
  controllers: [ConfigPlaceholderController],
  providers: [RolesGuard],
  exports: [],
})
export class ConfigModule {}

@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditPlaceholderController {
  @Get()
  @Roles(UserRole.NEPHROLOGIST, UserRole.ADMIN)
  findAll() {
    return [];
  }
}

@Module({
  imports: [AuthModule],
  controllers: [AuditPlaceholderController],
  providers: [RolesGuard],
  exports: [],
})
export class AuditModule {}

@Module({})
export class BaselineModule {}

@Module({})
export class RealtimeModule {}

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    PatientsModule,
    MeasurementsModule,
    BaselineModule,
    AuditModule,
    ConfigModule,
    DevicesModule,
    BenchModule,
    RealtimeModule,
  ],
  controllers: [HealthController],
  providers: [RolesGuard],
})
export class AppModule {}
