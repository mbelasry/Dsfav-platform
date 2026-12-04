import { jest } from '@jest/globals';
import { MeasurementState } from '@prisma/client';
import { CLINICAL_DISCLAIMER } from '../../common/constants.js';
import { FavRecordingsClient } from './fav-recordings.client.js';
import { MeasurementsService } from './measurements.service.js';

describe('FavRecordingsClient & external/txt import', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('[UC1] returns disconnected state gracefully when FAV_RECORDINGS_URL is missing or placeholder', async () => {
    delete process.env.FAV_RECORDINGS_URL;
    delete process.env.FAV_RECORDINGS_API_KEY;
    const client = new FavRecordingsClient();
    const res = await client.listMetadata();
    expect(res.connected).toBe(false);
    expect(res.items).toEqual([]);
  });

  it('[UC1] queries external FAV endpoint with apikey and Authorization headers', async () => {
    process.env.FAV_RECORDINGS_URL = 'https://example.supabase.co/rest/v1/fav_recordings';
    process.env.FAV_RECORDINGS_API_KEY = 'eyJhbGciOiJIUzI1NiJ9.payload.sig';

    const mockFetch = jest.fn(async () => ({
      ok: true,
      json: async () => [
        {
          id: 7,
          device_id: 'FAV-ESP32-01',
          session_id: 338677,
          fs_hz: 1000,
          bandpass_low_hz: 50,
          bandpass_high_hz: 400,
          sample_count: 15000,
          rms_g: 0.003039,
          peak_g: 0.01245,
          recorded_at: '2026-12-03T21:15:00.000Z',
        },
      ],
    })) as unknown as typeof fetch;

    const prevFetch = globalThis.fetch;
    globalThis.fetch = mockFetch;
    try {
      const client = new FavRecordingsClient();
      const res = await client.listMetadata('FAV-ESP32-01', 10);
      expect(res.connected).toBe(true);
      expect(res.endpointHost).toBe('example.supabase.co');
      expect(res.items).toHaveLength(1);
      const [calledUrl, calledInit] = (mockFetch as unknown as jest.Mock).mock.calls[0] as [string, RequestInit];
      expect(calledUrl).toContain('device_id=eq.FAV-ESP32-01');
      expect((calledInit.headers as Record<string, string>).apikey).toBe('eyJhbGciOiJIUzI1NiJ9.payload.sig');
      expect((calledInit.headers as Record<string, string>).Authorization).toBe('Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig');
    } finally {
      globalThis.fetch = prevFetch;
    }
  });

  it('[NO-LOSS] [DISCLAIMER] importExternalRecording is idempotent per recording id and patient', async () => {
    const existingRow = {
      id: 'm-existing-7',
      state: MeasurementState.ANALYSED,
      status: 'NORMAL',
      rejectReason: 'NONE',
      cleanDurationSec: 15.0,
      artifactRatioPct: 0,
      avgPressureKpa: 5.0,
      rmsValue: 0.003039,
      peakAmplitude: 0.01245,
      dominantFreqHz: 118,
      highLowEnergyRatio: 0.45,
      baselineDeviationScore: 0.2,
      spectrogramJson: [],
      thrillAnalysis: { sample_count: 15000, fs_hz: 1000, duration_s: 15.0, mean_mg: 0.0, summary: {}, windows: [], charts: {} },
    };

    const prisma = {
      patientPseudo: { findUnique: jest.fn(async () => ({ id: 'p-1', idPseudo: 'PT-CAS-8841', baselineLocked: true, baselineVector: null })) },
      measurement: { findUnique: jest.fn(async () => existingRow) },
    };
    const favClient = {
      fetchRecording: jest.fn(async () => ({
        id: 7,
        device_id: 'FAV-ESP32-01',
        session_id: 338677,
        fs_hz: 1000,
        bandpass_low_hz: 50,
        bandpass_high_hz: 400,
        sample_count: 15000,
        rms_g: 0.003039,
        peak_g: 0.01245,
        samples: [0.001, -0.001],
        recorded_at: '2026-12-03T21:15:00.000Z',
      })),
    };
    const dspClient = { analyzeSamples: jest.fn() };
    const service = new MeasurementsService(
      prisma as never,
      {} as never,
      {} as never,
      dspClient as never,
      favClient as never,
      {} as never,
    );

    const res = await service.importExternalRecording(
      { idPseudo: 'PT-CAS-8841', recordingId: 7 },
      { sub: 'u-nurse-001', role: 'NURSE' },
    );

    expect(res.measurementId).toBe('m-existing-7');
    expect(res.disclaimer).toBe(CLINICAL_DISCLAIMER);
    expect(dspClient.analyzeSamples).not.toHaveBeenCalled();
  });
});
