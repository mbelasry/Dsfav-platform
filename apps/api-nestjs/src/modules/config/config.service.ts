import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class ConfigService {
  constructor(private readonly prisma: PrismaService) {}

  async getActive() {
    const active = await this.prisma.configVersion.findFirst({
      where: { status: 'ACTIVE' },
      orderBy: { version: 'desc' },
      select: { id: true, version: true, values: true, publishedAt: true },
    });
    if (!active) {
      throw new ServiceUnavailableException({
        code: 'CONFIG_UNAVAILABLE',
        message_fr: 'Aucune configuration clinique active',
        retryable: true,
      });
    }
    return active;
  }
}
