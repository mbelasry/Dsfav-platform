import { describe, expect, it, jest } from '@jest/globals';
import { AuditService } from './audit.service.js';
import { PrismaService } from '../../common/prisma.service.js';

describe('AuditService', () => {
  it('[AUTHZ-MATRIX] filters audit rows by action, entity, and date', async () => {
    const row = {
      id: 'audit-1',
      action: 'DEVICE_CALIBRATED',
      entity: 'Device',
      entityId: 'device-1',
      at: new Date('2026-11-08T00:00:00.000Z'),
      after: { calibrationGain: 1.02, reason: 'Contrôle au banc' },
      actor: { role: 'ADMIN' },
    };
    const findMany = jest.fn((..._args: any[]) => Promise.resolve([row]));
    const prisma = { auditEvent: { findMany } } as unknown as PrismaService;
    const service = new AuditService(prisma);
    const from = new Date('2026-11-01T00:00:00.000Z');
    const to = new Date('2026-11-08T00:00:00.000Z');

    const result = await service.list({ action: 'DEVICE_CALIBRATED', entity: 'Device', entityId: 'device-1', from, to });

    expect(findMany).toHaveBeenCalledWith({
      where: {
        action: 'DEVICE_CALIBRATED',
        entity: 'Device',
        entityId: 'device-1',
        at: { gte: from, lte: to },
      },
      select: {
        id: true,
        action: true,
        entity: true,
        entityId: true,
        at: true,
        after: true,
        actor: { select: { role: true } },
      },
      orderBy: { at: 'desc' },
      take: 500,
    });
    expect(result).toEqual([{
      id: 'audit-1',
      action: 'DEVICE_CALIBRATED',
      entity: 'Device',
      entityId: 'device-1',
      actorRole: 'ADMIN',
      at: row.at,
      after: { calibrationGain: 1.02, reason: 'Contrôle au banc' },
    }]);
  });
});
