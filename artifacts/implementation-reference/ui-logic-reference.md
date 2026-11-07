BLOCK 2: Remaining 3 Next.js UI Screens (web-nextjs)

🖥️ Screen 01: Nurse Live Capture Station (apps/web-nextjs/src/app/capture/page.tsx)

Implements UC1, UC2, UC3, UC4, UC5, UC13 with a live 60fps HTML5 Canvas Dual
Oscilloscope (ADXL355 + LIS2DW12 violet motion mask) and interactive Contact
Pressure Gate.

// apps/web-nextjs/src/app/capture/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Radio,
  BatteryCharging,
  Wifi,
  AlertCircle,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";

export default function NurseLiveCapturePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [idPseudo, setIdPseudo] = useState("PT-CAS-8841");
  const [pressureKpa, setPressureKpa] = useState<number>(4.8); // Optimal: 3.0 - 8.5 kPa
  const [simulatingMotion, setSimulatingMotion] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  // UC2 / UC3 Pressure Gate Evaluation
  const isTooLow = pressureKpa < 2.5;
  const isCompressingFav = pressureKpa > 9.0;
  const isPressureCompliant = !isTooLow && !isCompressingFav;

  // Timer Loop (20-30s Target - FP1)
  useEffect(() => {
    if (!isRecording || !isPressureCompliant) return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => {
        if (prev >= 25.0) {
          setIsRecording(false);
          return 25.0;
        }
        return +(prev + 0.1).toFixed(1);
      });
    }, 100);
    return () => clearInterval(timer);
  }, [isRecording, isPressureCompliant]);

  // 60fps Dual-Sensor Oscilloscope (ADXL355 Thrill + LIS2DW12 Arm Motion Curtain)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Subtle clinical grid
      ctx.strokeStyle = "#F1F5F9";
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // 1. Top Trace: ADXL355 Vascular Thrill Vibration (Surgical Emerald #10B981)
      ctx.beginPath();
      ctx.strokeStyle = isCompressingFav ? "#EF4444" : "#0D9488";
      ctx.lineWidth = 2.2;
      for (let x = 0; x < canvas.width; x++) {
        const pulsatileEnvelope = 1 + 0.6 * Math.sin((x + phase) * 0.04);
        const thrillCarrier =
          Math.sin((x + phase * 3) * 0.35) * 18 * pulsatileEnvelope +
          Math.sin((x + phase * 5) * 0.8) * 6;
        const motionSpike = simulatingMotion && x > 260 && x < 460 ? Math.sin(x * 0.9) * 35 : 0;
        const y = 85 + thrillCarrier + motionSpike;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 2. Bottom Trace: LIS2DW12 Secondary Arm Motion Sensor (Violet #8B5CF6)
      ctx.beginPath();
      ctx.strokeStyle = "#8B5CF6";
      ctx.lineWidth = 1.8;
      for (let x = 0; x < canvas.width; x++) {
        const armNoise =
          simulatingMotion && x > 260 && x < 460
            ? Math.sin((x + phase) * 0.25) * 28
            : Math.sin((x + phase) * 0.05) * 2;
        const y = 210 + armNoise;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      // UC4 Violet Mask Overlay when LIS2DW12 detects arm movement
      if (simulatingMotion) {
        ctx.fillStyle = "rgba(139, 92, 246, 0.16)";
        ctx.fillRect(260, 10, 200, 250);
        ctx.fillStyle = "#6D28D9";
        ctx.font = "bold 11px sans-serif";
        ctx.fillText("UC4 : Artéfact mouvement détecté & écarté (LIS2DW12)", 270, 30);
      }

      phase += 2.5;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [simulatingMotion, isCompressingFav]);

  return (
    <div className="min-h-screen bg-[#F3F6F8] text-[#0F172A] p-6 font-sans">
      <div className="max-w-[1440px] mx-auto space-y-6">
        
        {/* TOP HEADER BAR (UC5 Pseudonymized ID + UC13 Battery) */}
        <header className="bg-white rounded-[20px] p-5 border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-bold">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Station d&apos;Acquisition Routine du Thrill (UC1 — 20 à 30s)</h1>
              <p className="text-xs text-slate-500">
                Opérateur : Infirmier de Dialyse • Capteurs : ADXL355 (Thrill) + LIS2DW12 (Mouvement)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 text-xs">
              <span className="text-slate-400 block">ID Patient Pseudonymisé (UC5/FC1)</span>
              <input
                value={idPseudo}
                onChange={(e) => setIdPseudo(e.target.value)}
                className="font-mono font-bold text-slate-900 bg-transparent focus:outline-none"
              />
            </div>

            <div className="bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200 text-xs flex items-center gap-2">
              <BatteryCharging className="w-4 h-4 text-emerald-600" />
              <div>
                <span className="font-mono font-bold text-emerald-900">86% Batterie (UC13)</span>
                <span className="text-[10px] text-emerald-700 block">~24 mesures disponibles</span>
              </div>
            </div>
          </div>
        </header>

        {/* UC2 & UC3: CONTACT PRESSURE & POSITIONING QUALITY GATE */}
        <section className="bg-white rounded-[20px] p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                1. Contrôle Qualité du Positionnement & Pression d&apos;Appui (UC2 / FP2)
              </h2>
              <p className="text-xs text-slate-500">
                Garantit une mesure reproductible d&apos;une séance à l&apos;autre sans comprimer la FAV
              </p>
            </div>

            {/* Interactive Simulation Controls for Demo */}
            <div className="flex items-center gap-3 text-xs">
              <span className="text-slate-500 font-medium">Simuler Pression (kPa) :</span>
              <input
                type="range"
                min="0.5"
                max="12.0"
                step="0.2"
                value={pressureKpa}
                onChange={(e) => setPressureKpa(parseFloat(e.target.value))}
                className="w-36 accent-[#4F46E5]"
              />
              <span className="font-mono font-bold w-16">{pressureKpa.toFixed(1)} kPa</span>
            </div>
          </div>

          {/* Visual Pressure Zone Bar */}
          <div className="relative h-4 w-full rounded-full bg-slate-100 overflow-hidden flex">
            <div className="w-[20%] bg-amber-200/70 border-r border-white" title="Appui insuffisant" />
            <div className="w-[55%] bg-emerald-200/70 border-r border-white" title="Zone optimale sans compression" />
            <div className="w-[25%] bg-red-300/70" title="Risque de compression de la FAV" />
            <motion.div
              animate={{ left: `${Math.min(96, (pressureKpa / 12) * 100)}%` }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              className="absolute top-0 bottom-0 w-3 rounded-full bg-slate-900 shadow"
            />
          </div>

          {/* UC3 Alert Banner if Non-Compliant */}
          {!isPressureCompliant ? (
            <motion.div
              initial={{ x: -6 }}
              animate={{ x: [0, -4, 4, -4, 0] }}
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span>
                  {isCompressingFav
                    ? "ALERTE UC3 : Pression excessive (>9 kPa) ! Risque de compression de la FAV — Repositionner le capteur."
                    : "ALERTE UC3 : Contact cutané insuffisant (<2.5 kPa) — Repositionner le capteur."}
                </span>
              </div>
              <span className="font-mono uppercase bg-red-100 px-2 py-0.5 rounded">Acquisition bloquée</span>
            </motion.div>
          ) : (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Message UC2 : « Mesure correcte » — Pression d&apos;appui conforme et sans compression.</span>
              </div>
              <span className="font-mono text-emerald-700">Prêt pour acquisition 20–30s</span>
            </div>
          )}
        </section>

        {/* MAIN OSCILLOSCOPE WORKSPACE (UC1 + UC4) */}
        <section className="bg-white rounded-[20px] p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                2. Flux Temps-Réel : Vibration du Thrill (ADXL355) & Mouvement du Bras (LIS2DW12)
              </h2>
              <p className="text-xs text-slate-500">
                Échantillonnage continu 1000 Hz • Rejet automatique des segments perturbés (UC4)
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setSimulatingMotion(!simulatingMotion)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  simulatingMotion
                    ? "bg-violet-100 border-violet-300 text-violet-800"
                    : "bg-slate-50 border-slate-200 text-slate-600"
                }`}
              >
                {simulatingMotion ? "✓ Artéfact Bras Actif (UC4)" : "Simuler Mouvement du Bras (UC4)"}
              </button>

              <button
                disabled={!isPressureCompliant}
                onClick={() => {
                  setElapsedSec(0);
                  setIsRecording(true);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4F46E5] disabled:bg-slate-300 text-white text-xs font-semibold shadow-sm"
              >
                <Play className="w-3.5 h-3.5" /> Démarrer Mesure (25s)
              </button>

              <button
                onClick={() => {
                  setIsRecording(false);
                  setElapsedSec(0);
                }}
                className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl border border-slate-200 bg-[#FAFBFD] p-4">
            <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-2">
              <span className="text-teal-700">● Voie 1 : ADXL355 — Thrill Vasculaire (15–450 Hz)</span>
              <span className="font-mono text-sm font-bold text-slate-900">
                Chronomètre : {elapsedSec.toFixed(1)}s / 25.0s
              </span>
              <span className="text-violet-700">● Voie 2 : LIS2DW12 — Mouvement Bras (Référence Artéfact)</span>
            </div>
            <canvas ref={canvasRef} width={1100} height={260} className="w-full h-[260px]" />
          </div>

          {/* Mandatory Message 16 Clinical Disclaimer */}
          <div className="flex items-center justify-between pt-2 text-xs text-slate-500 border-t border-slate-100">
            <span className="flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-[#4F46E5]" />
              <strong>Mention obligatoire (Message 16) :</strong> Aide à la décision uniquement — la décision d&apos;un examen écho-Doppler reste médicale.
            </span>
            <span className="font-mono text-emerald-700 flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5" /> Synchronisation HTTPS Serveur Central active (UC12)
            </span>
          </div>
        </section>

      </div>
    </div>
  );
}

🖥️ Screen 03: Intern Hemodynamic Phantom Training Bench (apps/web-nextjs/src/app/training-bench/page.tsx)

Implements FP4 (UC10, UC11) allowing medical interns to set the peristaltic pump
flow rate and controlled stenosis clamp percentage, record their manual
palpation sensation, and view objective spectral concordance.

// apps/web-nextjs/src/app/training-bench/page.tsx
"use client";

import React, { useState } from "react";
import { Sliders, CheckCircle, Award, Activity } from "lucide-react";

const STENOSIS_PRESETS = [
  { pct: 0, rms: 0.152, peakHz: 62, ratio: 0.28, expected: "Thrill continu doux (Normal)" },
  { pct: 30, rms: 0.138, peakHz: 115, ratio: 0.64, expected: "Léger frémissement systolique" },
  { pct: 50, rms: 0.094, peakHz: 178, ratio: 1.42, expected: "Renforcement systolique rugueux (Sténose)" },
  { pct: 75, rms: 0.041, peakHz: 245, ratio: 2.15, expected: "Thrill très faible / hyperpulsatile" },
];

export default function InternTrainingBenchPage() {
  const [flowMlMin, setFlowMlMin] = useState(450);
  const [stenosisIdx, setStenosisIdx] = useState(2); // 50% Stenosis default
  const [internSelection, setInternSelection] = useState("Renforcement systolique rugueux (Sténose)");
  const [revealed, setRevealed] = useState(true);

  const currentBench = STENOSIS_PRESETS[stenosisIdx];
  const isConcordant = internSelection === currentBench.expected;

  return (
    <div className="min-h-screen bg-[#F3F6F8] text-[#0F172A] p-6 font-sans">
      <div className="max-w-[1440px] mx-auto space-y-6">
        <header className="bg-white rounded-[20px] p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold">
                Banc d&apos;Essai Hémodynamique — Formation des Internes (FP4 / UC10 & UC11)
              </h1>
              <p className="text-xs text-slate-500">
                Support physique : Pompe péristaltique + Tube silicone + Rétrécissement contrôlé
              </p>
            </div>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-indigo-50 text-[#4F46E5] text-xs font-semibold">
            Session Formation : Interne en Néphrologie
          </span>
        </header>

        <div className="grid grid-cols-12 gap-6">
          {/* STEP 1: BENCH SETUP (UC10) */}
          <section className="col-span-12 lg:col-span-4 bg-white rounded-[20px] p-6 border border-slate-200/80 shadow-sm space-y-5">
            <h2 className="text-sm font-bold text-slate-900">
              1. Réglage du Banc Expérimental (UC10)
            </h2>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span>Débit de la Pompe Péristaltique</span>
                <span className="font-mono font-bold text-[#4F46E5]">{flowMlMin} mL/min</span>
              </div>
              <input
                type="range"
                min="200"
                max="800"
                step="50"
                value={flowMlMin}
                onChange={(e) => setFlowMlMin(Number(e.target.value))}
                className="w-full accent-[#4F46E5]"
              />
            </div>

            <div>
              <span className="text-xs font-medium block mb-2">
                Degré de Rétrécissement Contrôlé (Clamp de Sténose)
              </span>
              <div className="grid grid-cols-4 gap-2">
                {STENOSIS_PRESETS.map((item, idx) => (
                  <button
                    key={item.pct}
                    onClick={() => setStenosisIdx(idx)}
                    className={`py-2.5 rounded-xl font-mono text-xs font-bold border transition ${
                      stenosisIdx === idx
                        ? "bg-[#4F46E5] text-white border-[#4F46E5]"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {item.pct}%
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-2">
              <span className="font-bold text-slate-800 block">2. Sensation Palpatoire Notée par l&apos;Interne</span>
              {STENOSIS_PRESETS.map((preset) => (
                <label
                  key={preset.expected}
                  className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white cursor-pointer"
                >
                  <input
                    type="radio"
                    name="palpation"
                    checked={internSelection === preset.expected}
                    onChange={() => setInternSelection(preset.expected)}
                    className="accent-[#4F46E5]"
                  />
                  <span>{preset.expected}</span>
                </label>
              ))}
            </div>
          </section>

          {/* STEP 2: OBJECTIVE DSFAV MEASUREMENT & CONCORDANCE (UC11) */}
          <section className="col-span-12 lg:col-span-8 bg-white rounded-[20px] p-6 border border-slate-200/80 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  3. Comparaison Palpation vs Mesure Objective DSFAV (UC11)
                </h2>
                <p className="text-xs text-slate-500">
                  Extraction des caractéristiques (UC6) : RMS, FFT, Spectrogramme STFT et Ratio HF/BF
                </p>
              </div>
              <div
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                  isConcordant
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                <Award className="w-4 h-4" />
                {isConcordant ? "Concordance Excellente (100%)" : "Discordance — Refaire la palpation (UC11 Alt)"}
              </div>
            </div>

            {revealed && (
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs text-slate-400 block">Énergie Vibratoire RMS</span>
                  <span className="text-2xl font-bold font-mono text-slate-900 mt-1 block">
                    {currentBench.rms} g
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs text-slate-400 block">Pic de Turbulence FFT</span>
                  <span className="text-2xl font-bold font-mono text-[#4F46E5] mt-1 block">
                    {currentBench.peakHz} Hz
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs text-slate-400 block">Ratio Spectral HF/BF</span>
                  <span className="text-2xl font-bold font-mono text-emerald-600 mt-1 block">
                    {currentBench.ratio}
                  </span>
                </div>
              </div>
            )}

            <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-100 text-xs text-slate-700 space-y-2 leading-relaxed">
              <div className="font-bold text-[#4F46E5] flex items-center gap-2">
                <Activity className="w-4 h-4" /> Explication Hémodynamique pour l&apos;Interne :
              </div>
              <p>
                Avec un rétrécissement réglé à <strong>{currentBench.pct}%</strong> et un débit de{" "}
                <strong>{flowMlMin} mL/min</strong>, la vitesse du jet augmente dans la sténose (effet Venturi),
                élevant le nombre de Reynolds. Cela déplace l&apos;énergie vibratoire vers la bande haute fréquence
                (pic à <strong>{currentBench.peakHz} Hz</strong>), correspondant à la sensation tactile :{" "}
                <em>« {currentBench.expected} »</em>.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

🖥️ Screen 04: Multi-Device Fleet Synchronization Hub (apps/web-nextjs/src/app/devices/page.tsx)

Implements FP5 (UC12), FC2, and FC3 (UC13) showing inter-device calibration,
battery autonomy across multiple DSFAV units, and amortized cost tracking.

// apps/web-nextjs/src/app/devices/page.tsx
"use client";

import React from "react";
import { Wifi, BatteryCharging, RefreshCw, CheckCircle2, AlertTriangle } from "lucide-react";

const FLEET = [
  { serial: "DSFAV-UNIT-01", mac: "7C:DF:A1:90:11:01", battery: 88, offset: "+0.001 g", status: "Synchronisé (HTTPS)", lastSync: "Il y a 8s", sessionsToday: 24 },
  { serial: "DSFAV-UNIT-02", mac: "7C:DF:A1:90:11:02", battery: 74, offset: "-0.002 g", status: "Synchronisé (HTTPS)", lastSync: "Il y a 22s", sessionsToday: 21 },
  { serial: "DSFAV-UNIT-03", mac: "7C:DF:A1:90:11:03", battery: 14, offset: "+0.001 g", status: "Batterie Faible (UC13)", lastSync: "Il y a 2m", sessionsToday: 19 },
];

export default function FleetSyncPage() {
  return (
    <div className="min-h-screen bg-[#F3F6F8] text-[#0F172A] p-6 font-sans">
      <div className="max-w-[1440px] mx-auto space-y-6">
        <header className="bg-white rounded-[20px] p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">
              Flotte Multi-DSFAV & Synchronisation Serveur Central (FP5 / UC12 & UC13)
            </h1>
            <p className="text-xs text-slate-500">
              Cohérence inter-dispositifs au sein du centre d&apos;hémodialyse • API REST/WSS HTTPS
            </p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold">
            <RefreshCw className="w-3.5 h-3.5" /> Forcer Synchronisation Wi-Fi (UC12)
          </button>
        </header>

        {/* KPI ROW (FC2 Cost & FC3 Autonomy) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-[20px] border border-slate-200/80">
            <span className="text-xs text-slate-400 block">Unités DSFAV Connectées</span>
            <span className="text-2xl font-bold font-mono mt-1 block">3 / 3 Unités</span>
            <span className="text-[11px] text-emerald-600 mt-1 block">ESP32-C3 Wi-Fi + BLE Sécurisé</span>
          </div>
          <div className="bg-white p-5 rounded-[20px] border border-slate-200/80">
            <span className="text-xs text-slate-400 block">Autonomie Moyenne (FC3)</span>
            <span className="text-2xl font-bold font-mono mt-1 block">24 mesures / charge</span>
            <span className="text-[11px] text-slate-500 mt-1 block">Cible cahier des charges : ≥ 20/jour</span>
          </div>
          <div className="bg-white p-5 rounded-[20px] border border-slate-200/80">
            <span className="text-xs text-slate-400 block">Coût Prototype / Cible (FC2)</span>
            <span className="text-2xl font-bold font-mono mt-1 block">1 250 DH</span>
            <span className="text-[11px] text-emerald-600 mt-1 block">Cible : 900–1 500 DH (Proto)</span>
          </div>
          <div className="bg-white p-5 rounded-[20px] border border-slate-200/80">
            <span className="text-xs text-slate-400 block">Amortissement par Mesure (FC2)</span>
            <span className="text-2xl font-bold font-mono text-emerald-600 mt-1 block">0.65 DH</span>
            <span className="text-[11px] text-slate-500 mt-1 block">Cible : 0.50–1.00 DH / mesure</span>
          </div>
        </div>

        {/* FLEET TABLE */}
        <div className="bg-white rounded-[20px] p-6 border border-slate-200/80 shadow-sm">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase">
                <th className="py-3">Dispositif (ESP32-C3)</th>
                <th className="py-3">Adresse MAC</th>
                <th className="py-3">Batterie (UC13)</th>
                <th className="py-3">Écart Inter-Dispositif (FP5)</th>
                <th className="py-3">Mesures / Jour</th>
                <th className="py-3">Statut Synchronisation (UC12)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {FLEET.map((d) => (
                <tr key={d.serial}>
                  <td className="py-4 font-mono font-bold text-slate-900">{d.serial}</td>
                  <td className="py-4 font-mono text-slate-500">{d.mac}</td>
                  <td className="py-4">
                    <span className={`font-mono font-bold ${d.battery < 20 ? "text-amber-600" : "text-emerald-600"}`}>
                      {d.battery}%
                    </span>
                  </td>
                  <td className="py-4 font-mono">{d.offset} (Conforme)</td>
                  <td className="py-4 font-mono">{d.sessionsToday} mesures</td>
                  <td className="py-4">
                    {d.battery < 20 ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800">
                        <AlertTriangle className="w-3.5 h-3.5" /> Recharge requise avant mesure (UC13 Alt)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {d.status} ({d.lastSync})
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


