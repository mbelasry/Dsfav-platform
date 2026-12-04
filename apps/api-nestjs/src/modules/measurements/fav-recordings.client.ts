import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';

export interface ExternalFavRecordingMetadata {
  id: number;
  device_id: string;
  session_id: number;
  fs_hz: number;
  bandpass_low_hz: number;
  bandpass_high_hz: number;
  sample_count: number;
  rms_g: number;
  peak_g: number;
  recorded_at: string;
}

export interface ExternalFavRecordingFull extends ExternalFavRecordingMetadata {
  samples: number[];
}

export interface ExternalFavListResult {
  connected: boolean;
  endpointHost: string | null;
  errorMessage: string | null;
  items: ExternalFavRecordingMetadata[];
}

const DEFAULT_DEVICE_CODE = 'FAV-ESP32-01';

@Injectable()
export class FavRecordingsClient {
  private getConfig(): { url: string; apiKey: string; host: string } | null {
    const url = process.env.FAV_RECORDINGS_URL?.trim();
    const apiKey = process.env.FAV_RECORDINGS_API_KEY?.trim();
    if (!url || !apiKey || apiKey === 'change-me') {
      return null;
    }
    try {
      const parsed = new URL(url);
      return { url: url.replace(/\/+$/, ''), apiKey, host: parsed.host };
    } catch {
      return null;
    }
  }

  private buildHeaders(apiKey: string): Record<string, string> {
    const headers: Record<string, string> = {
      apikey: apiKey,
      Accept: 'application/json',
    };
    if (apiKey.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${apiKey}`;
    }
    return headers;
  }

  async listMetadata(deviceCode?: string, limit = 20): Promise<ExternalFavListResult> {
    const cfg = this.getConfig();
    if (!cfg) {
      return {
        connected: false,
        endpointHost: null,
        errorMessage: 'Serveur externe FAV non configuré',
        items: [],
      };
    }

    const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
    const params = new URLSearchParams({
      select: 'id,device_id,session_id,fs_hz,bandpass_low_hz,bandpass_high_hz,sample_count,rms_g,peak_g,recorded_at',
      order: 'recorded_at.desc',
      limit: String(safeLimit),
    });
    if (deviceCode && deviceCode.trim().length > 0) {
      params.set('device_id', `eq.${deviceCode.trim()}`);
    }

    try {
      const response = await fetch(`${cfg.url}?${params.toString()}`, {
        method: 'GET',
        headers: this.buildHeaders(cfg.apiKey),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        return {
          connected: false,
          endpointHost: cfg.host,
          errorMessage: `Serveur FAV externe indisponible (HTTP ${response.status})`,
          items: [],
        };
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        return {
          connected: false,
          endpointHost: cfg.host,
          errorMessage: 'Réponse inattendue du serveur FAV externe',
          items: [],
        };
      }
      return {
        connected: true,
        endpointHost: cfg.host,
        errorMessage: null,
        items: data as ExternalFavRecordingMetadata[],
      };
    } catch {
      return {
        connected: false,
        endpointHost: cfg.host,
        errorMessage: 'Impossible de joindre le serveur FAV externe',
        items: [],
      };
    }
  }

  async fetchRecording(options: {
    recordingId?: number;
    deviceCode?: string;
  }): Promise<ExternalFavRecordingFull> {
    const cfg = this.getConfig();
    if (!cfg) {
      throw new ServiceUnavailableException({
        code: 'FAV_SERVER_UNCONFIGURED',
        message_fr: 'Serveur externe FAV non configuré',
        retryable: false,
      });
    }

    const params = new URLSearchParams();
    if (typeof options.recordingId === 'number' && Number.isFinite(options.recordingId)) {
      params.set('id', `eq.${Math.trunc(options.recordingId)}`);
      params.set('limit', '1');
    } else {
      const code = options.deviceCode?.trim() || DEFAULT_DEVICE_CODE;
      params.set('device_id', `eq.${code}`);
      params.set('order', 'recorded_at.desc');
      params.set('limit', '1');
    }

    let response: Response;
    try {
      response = await fetch(`${cfg.url}?${params.toString()}`, {
        method: 'GET',
        headers: this.buildHeaders(cfg.apiKey),
        signal: AbortSignal.timeout(10000),
      });
    } catch {
      throw new ServiceUnavailableException({
        code: 'FAV_SERVER_UNAVAILABLE',
        message_fr: 'Impossible de joindre le serveur FAV externe, réessayez plus tard',
        retryable: true,
      });
    }

    if (!response.ok) {
      throw new ServiceUnavailableException({
        code: 'FAV_SERVER_ERROR',
        message_fr: `Le serveur FAV externe a répondu avec le statut ${response.status}`,
        retryable: response.status >= 500,
      });
    }

    const payload = await response.json();
    if (!Array.isArray(payload) || payload.length === 0) {
      throw new BadRequestException({
        code: 'FAV_RECORDING_NOT_FOUND',
        message_fr: 'Aucun enregistrement FAV trouvé sur le serveur externe',
        retryable: false,
      });
    }

    const record = payload[0] as Partial<ExternalFavRecordingFull>;
    if (
      typeof record.id !== 'number' ||
      typeof record.fs_hz !== 'number' ||
      record.fs_hz <= 0 ||
      !Array.isArray(record.samples) ||
      record.samples.length === 0
    ) {
      throw new BadRequestException({
        code: 'FAV_RECORDING_INVALID',
        message_fr: 'L’enregistrement distant ne contient pas d’échantillons exploitables',
        retryable: false,
      });
    }

    return record as ExternalFavRecordingFull;
  }
}
