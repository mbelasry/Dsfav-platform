"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import {
  Brush,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";

interface BenchOutput {
  sample: number;
  sqi_valid: boolean;
  bras_bouge: boolean;
  rms_mg: number;
  e_bf: number;
  e_hf: number;
  ratio_hf_bf: number;
}

interface SerialPortLike {
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
  getInfo(): { usbVendorId?: number; usbProductId?: number };
}

interface SerialApiLike {
  requestPort(): Promise<SerialPortLike>;
  getPorts(): Promise<SerialPortLike[]>;
}

interface PortIdentity {
  usbVendorId?: number;
  usbProductId?: number;
}

const MAX_POINTS = 5000;
const SAVED_ROWS_KEY = "dsfav.sensor-live.rows.v2";
const SAVED_WINDOW_COUNT_KEY = "dsfav.sensor-live.windows.v2";
const SAVED_POINT_WINDOW_KEY = "dsfav.sensor-live.last-point.v2";
const SAVED_PORT_KEY = "dsfav.sensor-live.port";
const SAVED_DISPLAY_KEY = "dsfav.sensor-live.display";
const SAVED_INTERVAL_KEY = "dsfav.sensor-live.interval";

type DisplayKey = "rms_mg" | "e_bf" | "e_hf" | "ratio_hf_bf" | "sqi_valid" | "bras_bouge";
type DisplayOptions = Record<DisplayKey, boolean>;

const DEFAULT_DISPLAY: DisplayOptions = {
  rms_mg: true,
  e_bf: true,
  e_hf: true,
  ratio_hf_bf: true,
  sqi_valid: true,
  bras_bouge: true,
};

const DISPLAY_LABELS: Array<[DisplayKey, string]> = [
  ["rms_mg", "RMS et moyenne"],
  ["e_bf", "Énergie BF"],
  ["e_hf", "Énergie HF"],
  ["ratio_hf_bf", "Ratio HF/BF"],
  ["sqi_valid", "Qualité SQI"],
  ["bras_bouge", "Mouvement du bras"],
];

function readSavedDisplay(): DisplayOptions {
  if (typeof window === "undefined") return DEFAULT_DISPLAY;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(SAVED_DISPLAY_KEY) ?? "{}");
    if (typeof saved !== "object" || saved === null || Array.isArray(saved)) return DEFAULT_DISPLAY;
    const values = saved as Partial<Record<DisplayKey, unknown>>;
    return Object.fromEntries(DISPLAY_LABELS.map(([key]) => [
      key,
      typeof values[key] === "boolean" ? values[key] : DEFAULT_DISPLAY[key],
    ])) as DisplayOptions;
  } catch {
    return DEFAULT_DISPLAY;
  }
}

function readSavedRows(): BenchOutput[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(SAVED_ROWS_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((row): row is BenchOutput =>
      typeof row === "object" && row !== null &&
      typeof row.sample === "number" && isOutput(row),
    ).slice(-MAX_POINTS);
  } catch {
    return [];
  }
}

function readSavedCount(key: string): number {
  try {
    const value = Number(sessionStorage.getItem(key) ?? 0);
    return Number.isSafeInteger(value) && value >= 0 ? value : 0;
  } catch {
    return 0;
  }
}

function readSavedInterval(): number {
  try {
    const value = Number(localStorage.getItem(SAVED_INTERVAL_KEY) ?? 1);
    return Number.isSafeInteger(value) && value >= 1 && value <= 300 ? value : 1;
  } catch {
    return 1;
  }
}

function readSavedPortIdentity(): PortIdentity | null {
  try {
    const value = JSON.parse(localStorage.getItem(SAVED_PORT_KEY) ?? "null") as unknown;
    if (typeof value !== "object" || value === null) return null;
    const identity = value as PortIdentity;
    return typeof identity.usbVendorId === "number" || typeof identity.usbProductId === "number" ? identity : null;
  } catch {
    return null;
  }
}

function isOutput(value: unknown): value is Omit<BenchOutput, "sample"> {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.sqi_valid === "boolean" &&
    typeof item.bras_bouge === "boolean" &&
    ["rms_mg", "e_bf", "e_hf", "ratio_hf_bf"].every(
      (key) => typeof item[key] === "number" && Number.isFinite(item[key]),
    );
}

function parseLines(text: string): Omit<BenchOutput, "sample">[] {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line, index) => {
    let value: unknown;
    try {
      value = JSON.parse(line);
    } catch {
      throw new Error(`La ligne ${index + 1} n’est pas un JSON valide.`);
    }
    if (!isOutput(value)) {
      throw new Error(`La ligne ${index + 1} ne contient pas tous les champs attendus.`);
    }
    return value;
  });
}

function appendSample(previous: BenchOutput[], incoming: Omit<BenchOutput, "sample">, sample: number): BenchOutput[] {
  return [...previous, { ...incoming, sample }].slice(-MAX_POINTS);
}

function formatFr(value: number, digits: number): string {
  return value.toFixed(digits).replace(".", ",");
}

export function SensorLiveDashboard() {
  const [rows, setRows] = useState<BenchOutput[]>([]);
  const [receivedWindows, setReceivedWindows] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [serialState, setSerialState] = useState<"disconnected" | "connecting" | "reconnecting" | "connected">("disconnected");
  const [windowSize, setWindowSize] = useState<number | "all">(120);
  const [pointInterval, setPointInterval] = useState(1);
  const [frozenAt, setFrozenAt] = useState<number | null>(null);
  const [display, setDisplay] = useState<DisplayOptions>(DEFAULT_DISPLAY);
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [rmsHeight, setRmsHeight] = useState(320);
  const [energyHeight, setEnergyHeight] = useState(320);
  const [rmsWide, setRmsWide] = useState(false);
  const [energyWide, setEnergyWide] = useState(false);
  const portRef = useRef<SerialPortLike | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const readingRef = useRef(false);
  const receivedWindowsRef = useRef(0);
  const lastSavedWindowRef = useRef(0);
  const pointIntervalRef = useRef(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedRows = readSavedRows();
      const lastPoint = savedRows.at(-1)?.sample ?? 0;
      const savedWindows = Math.max(readSavedCount(SAVED_WINDOW_COUNT_KEY), lastPoint);
      const savedPointWindow = Math.max(readSavedCount(SAVED_POINT_WINDOW_KEY), lastPoint);
      receivedWindowsRef.current = savedWindows;
      lastSavedWindowRef.current = savedPointWindow;
      pointIntervalRef.current = readSavedInterval();
      setRows(savedRows);
      setReceivedWindows(savedWindows);
      setPointInterval(pointIntervalRef.current);
      setDisplay(readSavedDisplay());
      setStorageLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!storageLoaded) return;
    try {
      sessionStorage.setItem(SAVED_ROWS_KEY, JSON.stringify(rows));
      sessionStorage.setItem(SAVED_WINDOW_COUNT_KEY, String(receivedWindows));
      sessionStorage.setItem(SAVED_POINT_WINDOW_KEY, String(lastSavedWindowRef.current));
    } catch {
      // Keep live acquisition available when browser storage is disabled or full.
    }
  }, [rows, receivedWindows, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) return;
    try {
      localStorage.setItem(SAVED_DISPLAY_KEY, JSON.stringify(display));
    } catch {
      // Display preferences are optional.
    }
  }, [display, storageLoaded]);

  useEffect(() => {
    pointIntervalRef.current = pointInterval;
    if (!storageLoaded) return;
    try {
      localStorage.setItem(SAVED_INTERVAL_KEY, String(pointInterval));
    } catch {
      // The default sampling interval remains usable without browser storage.
    }
  }, [pointInterval, storageLoaded]);

  async function startReading(port: SerialPortLike) {
    setError(null);
    setSerialState("connecting");
    try {
      await port.open({ baudRate: 115200 });
      if (!port.readable) throw new Error("Le port série USB ne fournit aucun flux lisible.");
      portRef.current = port;
      readingRef.current = true;
      setSerialState("connected");
      const reader = port.readable.getReader();
      readerRef.current = reader;
      const decoder = new TextDecoder();
      let pending = "";
      try {
        while (readingRef.current) {
          const { value, done } = await reader.read();
          if (done) break;
          pending += decoder.decode(value, { stream: true });
          const lines = pending.split(/\r?\n/);
          pending = lines.pop() ?? "";
          const complete = lines.map((line) => line.trim()).filter(Boolean);
          for (const line of complete) {
            try {
              const [parsed] = parseLines(line);
              if (parsed) {
                const currentWindow = receivedWindowsRef.current + 1;
                receivedWindowsRef.current = currentWindow;
                setReceivedWindows(currentWindow);
                if (currentWindow - lastSavedWindowRef.current >= pointIntervalRef.current) {
                  lastSavedWindowRef.current = currentWindow;
                  setRows((previous) => appendSample(previous, parsed, currentWindow));
                }
              }
              setError(null);
            } catch (caught) {
              setError(caught instanceof Error ? caught.message : "Trame série invalide.");
            }
          }
        }
      } finally {
        reader.releaseLock();
        readerRef.current = null;
        await port.close().catch(() => undefined);
        if (portRef.current === port) portRef.current = null;
        readingRef.current = false;
        setSerialState("disconnected");
      }
    } catch (caught) {
      readingRef.current = false;
      portRef.current = null;
      setSerialState("disconnected");
      setError(caught instanceof Error ? caught.message : "Connexion USB impossible.");
    }
  }

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const serial = (navigator as Navigator & { serial?: SerialApiLike }).serial;
      if (!serial) return;
      setSerialState("reconnecting");
      void serial.getPorts().then(async (ports) => {
        if (cancelled) return;
        if (ports.length === 0) {
          setSerialState("disconnected");
          return;
        }
        const saved = readSavedPortIdentity();
        const matching = saved
          ? ports.find((port) => {
              const info = port.getInfo();
              return (saved.usbVendorId === undefined || info.usbVendorId === saved.usbVendorId) &&
                (saved.usbProductId === undefined || info.usbProductId === saved.usbProductId);
            })
          : ports.length === 1 ? ports[0] : undefined;
        if (matching && !cancelled) await startReading(matching);
        else setSerialState("disconnected");
      }).catch(() => setSerialState("disconnected"));
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      readingRef.current = false;
      void readerRef.current?.cancel().catch(() => undefined);
    };
  }, []);

  async function connectUsb() {
    const serial = (navigator as Navigator & { serial?: SerialApiLike }).serial;
    if (!serial) {
      setError("La liaison série USB nécessite Chrome ou Edge récent et une page sécurisée (localhost ou HTTPS).");
      return;
    }
    try {
      const port = await serial.requestPort();
      const info = port.getInfo();
      try {
        localStorage.setItem(SAVED_PORT_KEY, JSON.stringify(info));
      } catch {
        // Browser permission can still be reused even when local storage is unavailable.
      }
      await startReading(port);
    } catch (caught) {
      readingRef.current = false;
      portRef.current = null;
      setSerialState("disconnected");
      setError(caught instanceof Error ? caught.message : "Connexion USB impossible.");
    }
  }

  async function disconnectUsb() {
    readingRef.current = false;
    await readerRef.current?.cancel().catch(() => undefined);
  }

  const visibleRows = (frozenAt === null ? rows : rows.filter((row) => row.sample <= frozenAt));
  const latestVisibleSecond = visibleRows.at(-1)?.sample ?? 0;
  const chartRows = windowSize === "all"
    ? visibleRows
    : visibleRows.filter((row) => row.sample > latestVisibleSecond - windowSize);
  const latest = chartRows.at(-1);
  const averageRms = chartRows.length ? chartRows.reduce((total, row) => total + row.rms_mg, 0) / chartRows.length : null;
  const validCount = chartRows.filter((row) => row.sqi_valid).length;
  const maxRatio = chartRows.length ? Math.max(...chartRows.map((row) => row.ratio_hf_bf)) : null;
  const showEnergyChart = display.e_bf || display.e_hf || display.ratio_hf_bf;
  const showMetricCards = DISPLAY_LABELS.some(([key]) => display[key]);

  return (
    <section className="space-y-4" aria-label="Mesures en direct du capteur ESP32">
      <div>
        <h2 className="text-xl font-semibold text-text-primary">Données du capteur ESP32</h2>
        <p className="mt-1 text-sm text-text-secondary">Mesures reçues en USB série à 115200 bauds, une ligne JSON par fenêtre.</p>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          {serialState === "connected" ? (
            <button type="button" onClick={() => void disconnectUsb()} className="rounded-full bg-critical-tint px-4 py-2 text-sm font-medium text-critical-text">Déconnecter l’USB</button>
          ) : (
            <button type="button" onClick={() => void connectUsb()} disabled={serialState === "connecting" || serialState === "reconnecting"} className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
              {serialState === "connecting" ? "Connexion…" : serialState === "reconnecting" ? "Reconnexion…" : "Connecter l’ESP32 en USB"}
            </button>
          )}
          <span role="status" className="text-sm text-text-secondary">
            {serialState === "connected"
              ? "Port série connecté · 115200 bauds"
              : serialState === "reconnecting"
                ? "Recherche du port autorisé…"
                : "Aucun port série connecté"}
          </span>
          <span className="ml-auto text-sm text-text-secondary">
            {receivedWindows} {receivedWindows === 1 ? "fenêtre reçue" : "fenêtres reçues"} · {rows.length} {rows.length === 1 ? "point enregistré" : "points enregistrés"}
          </span>
        </div>

        {error ? <p role="alert" className="text-sm text-critical-text">{error}</p> : null}
      </Card>

      <Card className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-text-primary">Fenêtre d’analyse</span>
        {[30, 60, 120, 300, "all" as const].map((size) => {
          const selected = windowSize === size;
          return (
            <button key={size} type="button" onClick={() => setWindowSize(size)} aria-pressed={selected}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ${selected ? "bg-primary text-white" : "bg-well text-text-secondary hover:text-text-primary"}`}>
              {size === "all" ? "Tout" : `${size} s`}
            </button>
          );
        })}
        <button type="button" disabled={rows.length === 0}
          onClick={() => setFrozenAt(frozenAt === null ? (rows.at(-1)?.sample ?? 0) : null)}
          className="ml-auto rounded-full bg-surface px-4 py-2 text-sm font-medium text-text-primary ring-1 ring-hairline disabled:opacity-50">
          {frozenAt === null ? "Figer l’affichage" : "Reprendre le direct"}
        </button>
        <button type="button" disabled={rows.length === 0 && receivedWindows === 0}
          onClick={() => {
            setRows([]);
            setReceivedWindows(0);
            receivedWindowsRef.current = 0;
            lastSavedWindowRef.current = 0;
            setFrozenAt(null);
            setError(null);
          }}
          className="rounded-full px-4 py-2 text-sm font-medium text-critical-text ring-1 ring-critical-text/30 disabled:opacity-50">
          Effacer les courbes
        </button>
        <label className="flex items-center gap-2 text-sm text-text-secondary">
          Enregistrer un point toutes les
          <input type="number" min={1} max={300} step={1} value={pointInterval}
            aria-label="Intervalle d’enregistrement en secondes"
            onChange={(event) => {
              const value = Number(event.target.value);
              if (Number.isInteger(value) && value >= 1 && value <= 300) {
                pointIntervalRef.current = value;
                setPointInterval(value);
              }
            }}
            className="w-20 rounded-lg border border-hairline bg-surface px-2 py-1.5 text-center text-text-primary" />
          secondes
        </label>
        <p className="w-full text-xs text-text-muted">Chaque ligne reçue représente une fenêtre d’une seconde. Les courbes gardent un point selon cet intervalle (1 à 300 secondes).</p>
        {frozenAt !== null ? <span role="status" className="w-full text-xs text-text-muted">Affichage figé à la fenêtre #{frozenAt} ; la réception USB continue.</span> : null}
      </Card>

      <details className="rounded-2xl border border-hairline bg-surface p-4">
        <summary className="cursor-pointer text-sm font-semibold text-text-primary">Éléments affichés</summary>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3">
          {DISPLAY_LABELS.map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm text-text-secondary">
              <input type="checkbox" checked={display[key]} onChange={(event) => setDisplay((current) => ({ ...current, [key]: event.target.checked }))} />
              {label}
            </label>
          ))}
        </div>
      </details>

      {latest && showMetricCards ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {display.ratio_hf_bf ? <Metric label="Ratio HF/BF" value={formatFr(latest.ratio_hf_bf, 3)} /> : null}
          {display.sqi_valid ? <Metric label="Qualité SQI" value={latest.sqi_valid ? "Valide" : "Invalide"} /> : null}
          {display.bras_bouge ? <Metric label="Mouvement du bras" value={latest.bras_bouge ? "Détecté" : "Non détecté"} /> : null}
          {display.rms_mg ? <Metric label="RMS moyen affiché" value={`${averageRms === null ? "—" : formatFr(averageRms, 2)} mg`} /> : null}
          {display.sqi_valid ? <Metric label="Fenêtres SQI valides" value={`${validCount} / ${chartRows.length}`} /> : null}
          {display.ratio_hf_bf ? <Metric label="Ratio HF/BF max." value={maxRatio === null ? "—" : formatFr(maxRatio, 3)} /> : null}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {display.rms_mg ? <div className={`min-w-0 ${rmsWide ? "xl:col-span-2" : ""}`}>
        <ChartCard title="Intensité vibratoire" subtitle="RMS par fenêtre · mg" data={chartRows} height={rmsHeight} wide={rmsWide}
          onHeightChange={setRmsHeight} onWidthToggle={() => setRmsWide((wide) => !wide)}>
          <ComposedChart data={chartRows} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-hairline)" />
            <XAxis dataKey="sample" tick={{ fontSize: 11 }} label={{ value: "Temps écoulé (s)", position: "insideBottom", offset: -2, fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} width={48} />
            <Tooltip labelFormatter={(label) => `Temps ${label} s`} />
            <Line type="monotone" dataKey="rms_mg" name="RMS (mg)" stroke="#5B63D3" strokeWidth={2.5} dot={false} isAnimationActive={false} />
            {display.sqi_valid ? <Scatter data={chartRows.filter((row) => !row.sqi_valid)} dataKey="rms_mg" name="SQI invalide" fill="#D97706" shape="circle" /> : null}
            {chartRows.length > 20 ? <Brush dataKey="sample" height={20} stroke="#5B63D3" travellerWidth={8} /> : null}
          </ComposedChart>
        </ChartCard>
        </div> : null}
        {showEnergyChart ? <div className={`min-w-0 ${energyWide ? "xl:col-span-2" : ""}`}>
        <ChartCard title="Énergie et ratio" subtitle="Énergies BF/HF et ratio HF/BF" data={chartRows} height={energyHeight} wide={energyWide}
          onHeightChange={setEnergyHeight} onWidthToggle={() => setEnergyWide((wide) => !wide)}>
          <ComposedChart data={chartRows} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-hairline)" />
            <XAxis dataKey="sample" tick={{ fontSize: 11 }} label={{ value: "Temps écoulé (s)", position: "insideBottom", offset: -2, fontSize: 11 }} />
            <YAxis yAxisId="energy" tick={{ fontSize: 11 }} width={48} />
            <YAxis yAxisId="ratio" orientation="right" tick={{ fontSize: 11 }} width={48} />
            <Tooltip labelFormatter={(label) => `Temps ${label} s`} />
            <Legend />
            {display.e_bf ? <Line yAxisId="energy" type="monotone" dataKey="e_bf" name="Énergie BF" stroke="#299A77" strokeWidth={2.5} dot={false} isAnimationActive={false} /> : null}
            {display.e_hf ? <Line yAxisId="energy" type="monotone" dataKey="e_hf" name="Énergie HF" stroke="#D68B35" strokeWidth={2.5} dot={false} isAnimationActive={false} /> : null}
            {display.ratio_hf_bf ? <Line yAxisId="ratio" type="monotone" dataKey="ratio_hf_bf" name="Ratio HF/BF" stroke="#8555B5" strokeWidth={2} dot={false} isAnimationActive={false} /> : null}
            {chartRows.length > 20 ? <Brush dataKey="sample" height={20} stroke="#5B63D3" travellerWidth={8} /> : null}
          </ComposedChart>
        </ChartCard>
        </div> : null}
      </div>

      <p className="text-xs leading-relaxed text-text-muted">SQI, mouvement et ratio HF/BF sont affichés comme indicateurs expérimentaux du banc. Ils ne constituent pas un diagnostic et leurs seuils restent à valider.</p>

      <details className="rounded-2xl border border-hairline bg-surface p-4">
        <summary className="cursor-pointer text-sm font-semibold text-text-primary">Comprendre les valeurs affichées</summary>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div><dt className="font-medium text-text-primary">RMS (mg)</dt><dd className="mt-1 text-text-secondary">Intensité efficace des vibrations filtrées au-dessus de 25 Hz, calculée sur une fenêtre d’une seconde.</dd></div>
          <div><dt className="font-medium text-text-primary">Énergie BF et HF</dt><dd className="mt-1 text-text-secondary">Énergies dans les bandes basse et haute fréquence. Les bandes exactes dépendent du capteur utilisé.</dd></div>
          <div><dt className="font-medium text-text-primary">Ratio HF/BF</dt><dd className="mt-1 text-text-secondary">Rapport sans unité entre les deux énergies. Indicateur expérimental à évaluer et calibrer sur le banc.</dd></div>
          <div><dt className="font-medium text-text-primary">SQI valide</dt><dd className="mt-1 text-text-secondary">Selon la règle configurée : bras immobile et RMS supérieur à 5 mg.</dd></div>
          <div><dt className="font-medium text-text-primary">Bras en mouvement</dt><dd className="mt-1 text-text-secondary">Signalement d’un mouvement détecté par le capteur secondaire, destiné à repérer les artefacts macroscopiques.</dd></div>
        </dl>
      </details>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-well p-3"><p className="text-xs text-text-secondary">{label}</p><p className="mt-1 font-semibold text-text-primary">{value}</p></div>;
}

function ChartCard({
  title,
  subtitle,
  data,
  children,
  height,
  wide,
  onHeightChange,
  onWidthToggle,
}: {
  title: string;
  subtitle: string;
  data: BenchOutput[];
  children: ReactElement;
  height: number;
  wide: boolean;
  onHeightChange: (height: number) => void;
  onWidthToggle: () => void;
}) {
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h3 className="font-semibold text-text-primary">{title}</h3><p className="text-xs text-text-secondary">{subtitle}</p></div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" aria-label={`Réduire la hauteur de ${title}`} disabled={height <= 240} onClick={() => onHeightChange(Math.max(240, height - 80))} className="h-8 w-8 rounded-lg bg-well text-text-primary disabled:opacity-40">−</button>
          <span className="min-w-14 text-center text-xs text-text-secondary">{height}px</span>
          <button type="button" aria-label={`Augmenter la hauteur de ${title}`} disabled={height >= 560} onClick={() => onHeightChange(Math.min(560, height + 80))} className="h-8 w-8 rounded-lg bg-well text-text-primary disabled:opacity-40">+</button>
          <button type="button" aria-pressed={wide} onClick={onWidthToggle} className="rounded-lg bg-well px-2.5 py-2 text-xs font-medium text-text-secondary">
            {wide ? "Demi-largeur" : "Pleine largeur"}
          </button>
        </div>
      </div>
      {data.length ? <div className="w-full" style={{ height }}><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div> : <div className="flex items-center justify-center rounded-xl bg-well px-6 text-center text-sm text-text-muted" style={{ height }}>Connectez l’ESP32 pour tracer les mesures reçues en direct.</div>}
    </Card>
  );
}
