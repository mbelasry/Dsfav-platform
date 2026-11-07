import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { RolesGuard } from '../../common/roles.guard.js';
import { ConfigController } from './config.controller.js';
import { ConfigService } from './config.service.js';

@Module({
  imports: [AuthModule],
  controllers: [ConfigController],
  providers: [ConfigService, RolesGuard],
  exports: [ConfigService],
})
export class ConfigModule {}
