"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";
import { SpectrogramChart } from "./spectrogram-chart";

export interface ThrillMetricStat {
  mean: number;
  std: number;
}

export interface ThrillWindowMetrics {
  debut_fenetre_s: number;
  milieu_fenetre_s: number;
  rms: number;
  peak_to_peak: number;
  kurtosis: number;
  intensite_thrill: number;
  centroide_hz: number;
}

export interface ThrillAnalysis {
  sample_count: number;
  fs_hz: number;
  duration_s: number;
  mean_mg: number;
  summary: {
    rms: ThrillMetricStat;
    peak_to_peak: ThrillMetricStat;
    kurtosis: ThrillMetricStat;
    intensite_thrill: ThrillMetricStat;
    centroide_hz: ThrillMetricStat;
  };
  windows: ThrillWindowMetrics[];
  charts: {
    raw_mg: { time_s: number[]; values: number[] };
    zoom_centered_ms2: { time_s: number[]; values: number[] };
    spectrogram_db: { time_s: number[]; freq_hz: number[]; db_matrix: number[][] };
    psd_welch: {
      freq_hz: number[];
      density: number[];
      band_low_hz: number;
      band_high_hz: number;
    };
  };
}

export interface ThrillLongitudinalPanelProps {
  analysis?: ThrillAnalysis | null;
  compact?: boolean;
  className?: string;
}

function formatFr(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return "—";
  return value.toFixed(digits).replace(".", ",");
}

function formatSciFr(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 0.01 && abs < 1000) {
    return value.toFixed(4).replace(".", ",");
  }
  return value.toExponential(2).replace(".", ",");
}

interface SummaryStatTileProps {
  label: string;
  meanText: string;
  stdText: string;
  unit: string;
  hint?: string;
}

function SummaryStatTile({ label, meanText, stdText, unit, hint }: SummaryStatTileProps) {
  return (
    <div className="rounded-[20px] bg-well p-4 flex flex-col justify-between gap-2">
      <span className="text-xs font-medium text-text-label">{label}</span>
      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 font-tabular">
        <span className="text-xl font-medium text-text-primary">{meanText}</span>
        <span className="text-xs text-text-secondary">± {stdText}</span>
        {unit ? <span className="text-xs text-text-muted">{unit}</span> : null}
      </div>
      {hint ? <span className="text-[11px] text-text-muted font-tabular">{hint}</span> : null}
    </div>
  );
}

export function ThrillLongitudinalPanel({
  analysis,
  compact = false,
  className = "",
}: ThrillLongitudinalPanelProps) {
  if (!analysis) {
    return null;
  }

  const { summary, windows, charts } = analysis;

  const rawData = charts.raw_mg.time_s.map((t, idx) => ({
    t,
    v: charts.raw_mg.values[idx] ?? 0,
  }));

  const zoomData = charts.zoom_centered_ms2.time_s.map((t, idx) => ({
    t,
    v: charts.zoom_centered_ms2.values[idx] ?? 0,
  }));

  const psdData = charts.psd_welch.freq_hz.map((f, idx) => {
    const d = Math.max(charts.psd_welch.density[idx] ?? 1e-20, 1e-20);
    return {
      f,
      db: +(10 * Math.log10(d)).toFixed(2),
      raw: d,
    };
  });

  const windowData = windows.map((w) => ({
    t: w.milieu_fenetre_s,
    intensite: w.intensite_thrill,
    centroide: w.centroide_hz,
  }));

  const chartHeight = compact ? 180 : 212;
  const rmsGHint = `≈ ${formatFr(summary.rms.mean / 9.81, 4)} g`;

  return (
    <Card className={`space-y-6 ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-3">
        <div>
          <h3 className="text-base font-semibold text-text-primary">
            Analyse vibratoire par fenêtres (suivi longitudinal)
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Fenêtres de 2,0 s (recouvrement 50 %) · bande du thrill 50–400 Hz · centroïde 20–400 Hz
          </p>
        </div>
        <span className="text-xs text-text-muted font-tabular">
          {analysis.sample_count.toLocaleString("fr-FR")} éch. · {Math.round(analysis.fs_hz)} Hz ·{" "}
          {formatFr(analysis.duration_s, 2)} s · moy. {formatFr(analysis.mean_mg, 1)} mg
        </span>
      </div>

      {/* Section A: 5 Python Summary Values (moyenne ± écart-type) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <SummaryStatTile
          label="RMS (centré)"
          meanText={formatFr(summary.rms.mean, 4)}
          stdText={formatFr(summary.rms.std, 3)}
          unit="m/s²"
          hint={rmsGHint}
        />
        <SummaryStatTile
          label="Amplitude crête-à-crête"
          meanText={formatFr(summary.peak_to_peak.mean, 4)}
          stdText={formatFr(summary.peak_to_peak.std, 3)}
          unit="m/s²"
        />
        <SummaryStatTile
          label="Kurtosis (excès Fisher)"
          meanText={formatFr(summary.kurtosis.mean, 2)}
          stdText={formatFr(summary.kurtosis.std, 2)}
          unit=""
          hint="0 = gaussien"
        />
        <SummaryStatTile
          label="Intensité du thrill"
          meanText={formatSciFr(summary.intensite_thrill.mean)}
          stdText={formatSciFr(summary.intensite_thrill.std)}
          unit="(m/s²)²/Hz"
          hint="Bande 50–400 Hz"
        />
        <SummaryStatTile
          label="Centroïde spectral"
          meanText={formatFr(summary.centroide_hz.mean, 1)}
          stdText={formatFr(summary.centroide_hz.std, 1)}
          unit="Hz"
          hint="Plage 20–400 Hz"
        />
      </div>

      {/* Section B: 6 Graphics (3x2 grid matching suivi_longitudinal.py) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1) Signal brut en mg */}
        <div className="rounded-[20px] bg-well p-4 space-y-2 min-w-0">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-text-label">1. Signal brut (mg)</span>
            <span className="text-text-muted font-tabular">{formatFr(analysis.duration_s, 1)} s</span>
          </div>
          <div className="w-full min-w-[220px]" role="img" aria-label="Signal vibratoire brut en millig">
            <ResponsiveContainer width="100%" height={chartHeight} minWidth={220}>
              <LineChart data={rawData} margin={{ top: 8, right: 12, bottom: 16, left: 4 }}>
                <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="t"
                  type="number"
                  domain={[0, "dataMax"]}
                  tickFormatter={(v) => `${formatFr(Number(v), 1)}`}
                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                  label={{ value: "Temps (s)", position: "insideBottom", offset: -10, fill: "var(--text-muted)", fontSize: 10 }}
                />
                <YAxis
                  width={48}
                  tickFormatter={(v) => formatFr(Number(v), 1)}
                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                />
                <Tooltip
                  formatter={(val) => [`${formatFr(Number(val), 2)} mg`, "Signal brut"]}
                  labelFormatter={(t) => `t = ${formatFr(Number(t), 2)} s`}
                  contentStyle={{ border: 0, borderRadius: 12, backgroundColor: "var(--bg-dark)", color: "white", fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="var(--primary)"
                  strokeWidth={1.5}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2) Zoom temporel 0-3 s (moyenne retirée) */}
        <div className="rounded-[20px] bg-well p-4 space-y-2 min-w-0">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-text-label">2. Zoom sur 3 s (moyenne retirée)</span>
            <span className="text-text-muted">m/s²</span>
          </div>
          <div className="w-full min-w-[220px]" role="img" aria-label="Zoom temporel sur 3 secondes en mètres par seconde carrée">
            <ResponsiveContainer width="100%" height={chartHeight} minWidth={220}>
              <LineChart data={zoomData} margin={{ top: 8, right: 12, bottom: 16, left: 4 }}>
                <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="t"
                  type="number"
                  domain={[0, 3]}
                  tickFormatter={(v) => `${formatFr(Number(v), 1)}`}
                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                  label={{ value: "Temps (s)", position: "insideBottom", offset: -10, fill: "var(--text-muted)", fontSize: 10 }}
                />
                <YAxis
                  width={48}
                  tickFormatter={(v) => formatFr(Number(v), 2)}
                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                />
                <Tooltip
                  formatter={(val) => [`${formatFr(Number(val), 4)} m/s²`, "Accélération centrée"]}
                  labelFormatter={(t) => `t = ${formatFr(Number(t), 2)} s`}
                  contentStyle={{ border: 0, borderRadius: 12, backgroundColor: "var(--bg-dark)", color: "white", fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="var(--cyan)"
                  strokeWidth={1.5}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3) Spectrogramme (dB) */}
        <div className="rounded-[20px] bg-well p-4 min-w-0">
          <SpectrogramChart
            matrix={charts.spectrogram_db.db_matrix}
            durationSec={analysis.duration_s}
            maxFreqHz={400}
            dominantFreqHz={summary.centroide_hz.mean}
            height={chartHeight}
            compact={compact}
            title="3. Spectrogramme (dB · fenêtre Hamming)"
          />
        </div>

        {/* 4) Densité spectrale de puissance (Welch) */}
        <div className="rounded-[20px] bg-well p-4 space-y-2 min-w-0">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-text-label">4. Densité spectrale de puissance (Welch)</span>
            <span className="text-text-muted">Bande 50–400 Hz</span>
          </div>
          <div className="w-full min-w-[220px]" role="img" aria-label="Densité spectrale de puissance de Welch avec mise en évidence de la bande 50 à 400 Hz">
            <ResponsiveContainer width="100%" height={chartHeight} minWidth={220}>
              <LineChart data={psdData} margin={{ top: 8, right: 12, bottom: 16, left: 4 }}>
                <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 3" />
                <ReferenceArea
                  x1={charts.psd_welch.band_low_hz}
                  x2={charts.psd_welch.band_high_hz}
                  fill="var(--accent)"
                  fillOpacity={0.22}
                />
                <XAxis
                  dataKey="f"
                  type="number"
                  domain={[0, "dataMax"]}
                  tickFormatter={(v) => `${Math.round(Number(v))}`}
                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                  label={{ value: "Fréquence (Hz)", position: "insideBottom", offset: -10, fill: "var(--text-muted)", fontSize: 10 }}
                />
                <YAxis
                  width={48}
                  tickFormatter={(v) => `${Math.round(Number(v))} dB`}
                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                />
                <Tooltip
                  formatter={(_val, _name, item) => [
                    `${formatSciFr(Number((item?.payload as { raw?: number })?.raw ?? 0))} (m/s²)²/Hz`,
                    "PSD Welch",
                  ]}
                  labelFormatter={(f) => `${formatFr(Number(f), 1)} Hz`}
                  contentStyle={{ border: 0, borderRadius: 12, backgroundColor: "var(--bg-dark)", color: "white", fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="db"
                  stroke="var(--primary)"
                  strokeWidth={1.75}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5) Intensité du thrill par fenêtre */}
        <div className="rounded-[20px] bg-well p-4 space-y-2 min-w-0">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-text-label">5. Intensité du thrill par fenêtre</span>
            <span className="text-text-muted">(m/s²)²/Hz</span>
          </div>
          <div className="w-full min-w-[220px]" role="img" aria-label="Évolution de l'intensité du thrill par fenêtre de 2 secondes">
            <ResponsiveContainer width="100%" height={chartHeight} minWidth={220}>
              <LineChart data={windowData} margin={{ top: 8, right: 12, bottom: 16, left: 4 }}>
                <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="t"
                  type="number"
                  domain={["dataMin", "dataMax"]}
                  tickFormatter={(v) => `${formatFr(Number(v), 1)}`}
                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                  label={{ value: "Temps (s)", position: "insideBottom", offset: -10, fill: "var(--text-muted)", fontSize: 10 }}
                />
                <YAxis
                  width={54}
                  tickFormatter={(v) => formatSciFr(Number(v))}
                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                />
                <Tooltip
                  formatter={(val) => [`${formatSciFr(Number(val))} (m/s²)²/Hz`, "Intensité thrill"]}
                  labelFormatter={(t) => `Centre fenêtre : ${formatFr(Number(t), 1)} s`}
                  contentStyle={{ border: 0, borderRadius: 12, backgroundColor: "var(--bg-dark)", color: "white", fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="intensite"
                  stroke="var(--periwinkle)"
                  strokeWidth={2}
                  dot={{ r: 3.5, fill: "var(--periwinkle)" }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 6) Centroïde spectral (Hz) par fenêtre */}
        <div className="rounded-[20px] bg-well p-4 space-y-2 min-w-0">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-text-label">6. Centroïde spectral (Hz) par fenêtre</span>
            <span className="text-text-muted">Hz</span>
          </div>
          <div className="w-full min-w-[220px]" role="img" aria-label="Évolution du centroïde spectral en hertz par fenêtre">
            <ResponsiveContainer width="100%" height={chartHeight} minWidth={220}>
              <LineChart data={windowData} margin={{ top: 8, right: 12, bottom: 16, left: 4 }}>
                <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="t"
                  type="number"
                  domain={["dataMin", "dataMax"]}
                  tickFormatter={(v) => `${formatFr(Number(v), 1)}`}
                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                  label={{ value: "Temps (s)", position: "insideBottom", offset: -10, fill: "var(--text-muted)", fontSize: 10 }}
                />
                <YAxis
                  width={48}
                  tickFormatter={(v) => `${Math.round(Number(v))}`}
                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                />
                <Tooltip
                  formatter={(val) => [`${formatFr(Number(val), 1)} Hz`, "Centroïde"]}
                  labelFormatter={(t) => `Centre fenêtre : ${formatFr(Number(t), 1)} s`}
                  contentStyle={{ border: 0, borderRadius: 12, backgroundColor: "var(--bg-dark)", color: "white", fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="centroide"
                  stroke="var(--normal)"
                  strokeWidth={2}
                  dot={{ r: 3.5, fill: "var(--normal)" }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Section C: Accessible Window Table (WCAG 2.2 AA text alternative) */}
      <details className="text-xs text-text-secondary">
        <summary className="min-h-11 cursor-pointer inline-flex items-center text-text-label font-medium underline underline-offset-2">
          Afficher le tableau par fenêtre ({windows.length} fenêtres de 2,0 s)
        </summary>
        <div className="mt-2 overflow-x-auto rounded-[14px] border border-hairline">
          <table className="w-full text-left font-tabular">
            <caption className="sr-only">Caractéristiques calculées par fenêtre de 2 secondes</caption>
            <thead className="bg-well text-text-label">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">Début (s)</th>
                <th scope="col" className="px-3 py-2 font-medium">RMS (m/s²)</th>
                <th scope="col" className="px-3 py-2 font-medium">Crête-à-crête (m/s²)</th>
                <th scope="col" className="px-3 py-2 font-medium">Kurtosis</th>
                <th scope="col" className="px-3 py-2 font-medium">Intensité thrill</th>
                <th scope="col" className="px-3 py-2 font-medium">Centroïde (Hz)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {windows.map((w) => (
                <tr key={w.debut_fenetre_s} className="hover:bg-well/60">
                  <th scope="row" className="px-3 py-2 font-medium text-text-primary">
                    {formatFr(w.debut_fenetre_s, 1)}
                  </th>
                  <td className="px-3 py-2">{formatFr(w.rms, 4)}</td>
                  <td className="px-3 py-2">{formatFr(w.peak_to_peak, 4)}</td>
                  <td className="px-3 py-2">{formatFr(w.kurtosis, 2)}</td>
                  <td className="px-3 py-2">{formatSciFr(w.intensite_thrill)}</td>
                  <td className="px-3 py-2">{formatFr(w.centroide_hz, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Card>
  );
}
