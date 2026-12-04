import type { DeviceInfo, PatientSummary, ThrillAnalysis } from "../model/types";

/**
 * Données de démonstration uniquement : jamais utilisées en mode direct.
 * Tout résultat produit à partir de ces données porte `demo: true` et
 * l'étiquette « Mode démonstration » jusqu'à l'écran.
 */
export const DEMO_INITIAL_PRESSURE_KPA = 4.8;

export const DEMO_PATIENTS: PatientSummary[] = [
  {
    idPseudo: "PT-CAS-8841",
    fistulaType: "radio-céphalique",
    side: "gauche",
    sessionsCount: 42,
    baselineStatus: "ACTIVE",
    lastMeasurementDate: "03/11 07:52",
    lastStatus: "UNUSUAL_EVOLUTION",
  },
  {
    idPseudo: "PT-CAS-7120",
    fistulaType: "brachio-céphalique",
    side: "droite",
    sessionsCount: 31,
    baselineStatus: "ACTIVE",
    lastMeasurementDate: "03/11 07:40",
    lastStatus: "NORMAL",
  },
  {
    idPseudo: "PT-CAS-6603",
    fistulaType: "radio-céphalique",
    side: "droite",
    sessionsCount: 2,
    baselineStatus: "BUILDING",
    baselineStep: 2,
    lastMeasurementDate: "03/11 07:31",
    lastStatus: "BASELINE_BUILDING",
  },
  {
    idPseudo: "PT-CAS-9015",
    fistulaType: "brachio-basilique",
    side: "gauche",
    sessionsCount: 18,
    baselineStatus: "ACTIVE",
    lastMeasurementDate: "03/11 07:18",
    lastStatus: "REJECTED_QUALITY",
  },
  {
    idPseudo: "PT-CAS-5530",
    fistulaType: "radio-céphalique",
    side: "gauche",
    sessionsCount: 56,
    baselineStatus: "ACTIVE",
    lastMeasurementDate: "01/11",
    lastStatus: "TO_CONFIRM",
  },
];

export const DEMO_DEVICE: DeviceInfo = {
  id: "DSFAV-UNIT-01",
  name: "DSFAV-UNIT-01",
  batteryPct: 86,
  connected: true,
  syncState: "SYNCED",
  macTail: "A4:1F",
  firmwareVersion: "1.3.2",
  estimatedMeasuresLeft: 24,
};

// Simulated 16 freq bins x 25 time steps STFT matrix (values 0.0 to 1.0)
export const DEMO_STFT_PREVIEW: number[][] = Array.from({ length: 16 }, (_, row) =>
  Array.from({ length: 25 }, (_, col) => {
    // Energy peak around row 3 (approx 75 Hz) and row 7 (approx 180 Hz)
    const baseEnergy = Math.exp(-Math.pow(row - 3, 2) / 4) * 0.8 + Math.exp(-Math.pow(row - 7, 2) / 3) * 0.5;
    const pulse = 0.2 * Math.sin((col / 25) * Math.PI * 4);
    return Math.max(0.05, Math.min(1.0, +(baseEnergy + pulse).toFixed(3)));
  }),
);

export const DEMO_THRILL_ANALYSIS: ThrillAnalysis = {
  sample_count: 15000,
  fs_hz: 1000,
  duration_s: 15.0,
  mean_mg: 0.04,
  summary: {
    rms: { mean: 0.0312, std: 0.0024 },
    peak_to_peak: { mean: 0.148, std: 0.015 },
    kurtosis: { mean: 0.18, std: 0.12 },
    intensite_thrill: { mean: 0.000018, std: 0.000003 },
    centroide_hz: { mean: 124.5, std: 8.2 },
  },
  windows: Array.from({ length: 14 }, (_, idx) => ({
    debut_fenetre_s: idx,
    milieu_fenetre_s: idx + 1,
    rms: +(0.03 + 0.002 * Math.sin(idx * 0.7)).toFixed(4),
    peak_to_peak: +(0.145 + 0.012 * Math.cos(idx * 0.6)).toFixed(4),
    kurtosis: +(0.15 + 0.08 * Math.sin(idx)).toFixed(3),
    intensite_thrill: +(0.000018 + 0.0000025 * Math.sin(idx * 0.8)).toFixed(7),
    centroide_hz: +(124 + 6 * Math.cos(idx * 0.5)).toFixed(1),
  })),
  charts: {
    raw_mg: {
      time_s: Array.from({ length: 150 }, (_, i) => +(i * 0.1).toFixed(2)),
      values: Array.from({ length: 150 }, (_, i) => +(3.2 * Math.sin(i * 0.45) + 0.8 * Math.cos(i * 1.1)).toFixed(3)),
    },
    zoom_centered_ms2: {
      time_s: Array.from({ length: 120 }, (_, i) => +(i * 0.025).toFixed(3)),
      values: Array.from({ length: 120 }, (_, i) => +(0.035 * Math.sin(i * 0.6) + 0.01 * Math.cos(i * 1.4)).toFixed(4)),
    },
    spectrogram_db: {
      time_s: Array.from({ length: 25 }, (_, i) => +(i * 0.6).toFixed(2)),
      freq_hz: Array.from({ length: 16 }, (_, r) => r * 25),
      db_matrix: DEMO_STFT_PREVIEW.map((row) => row.map((v) => +(20 * Math.log10(v) - 45).toFixed(2))),
    },
    psd_welch: {
      freq_hz: Array.from({ length: 41 }, (_, i) => i * 10),
      density: Array.from({ length: 41 }, (_, i) => {
        const f = i * 10;
        return +(1e-6 + 4e-5 * Math.exp(-Math.pow((f - 125) / 38, 2))).toFixed(8);
      }),
      band_low_hz: 50,
      band_high_hz: 400,
    },
  },
};
