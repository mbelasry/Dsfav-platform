import { Controller, Get, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../../common/roles.decorator.js';
import { RolesGuard } from '../../common/roles.guard.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ConfigService } from './config.service.js';

@Controller('config')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ConfigController {
  constructor(private readonly configService: ConfigService) {}

  @Get('active')
  @Roles(UserRole.NURSE, UserRole.NEPHROLOGIST, UserRole.ADMIN)
  getActive() {
    return this.configService.getActive();
  }
}
