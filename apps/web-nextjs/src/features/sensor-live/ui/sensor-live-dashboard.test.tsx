import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SensorLiveDashboard } from "./sensor-live-dashboard";

describe("SensorLiveDashboard", () => {
  afterEach(() => {
    cleanup();
    sessionStorage.clear();
    localStorage.clear();
    Reflect.deleteProperty(navigator, "serial");
    vi.restoreAllMocks();
  });

  it("reconnects to a previously authorized port, plots its data, and supports analysis controls", async () => {
    let streamController: ReadableStreamDefaultController<Uint8Array> | undefined;
    const port = {
      open: vi.fn().mockResolvedValue(undefined),
      close: vi.fn().mockResolvedValue(undefined),
      readable: new ReadableStream<Uint8Array>({ start(controller) { streamController = controller; } }),
      getInfo: () => ({ usbVendorId: 1234, usbProductId: 5678 }),
    };
    Object.defineProperty(navigator, "serial", {
      configurable: true,
      value: { getPorts: vi.fn().mockResolvedValue([port]), requestPort: vi.fn() },
    });
    localStorage.setItem("dsfav.sensor-live.port", JSON.stringify(port.getInfo()));

    render(<SensorLiveDashboard />);

    await waitFor(() => expect(port.open).toHaveBeenCalledWith({ baudRate: 115200 }));
    expect(screen.getByText(/Port série connecté/)).toBeInTheDocument();

    fireEvent.change(screen.getByRole("spinbutton", { name: "Intervalle d’enregistrement en secondes" }), { target: { value: "5" } });
    await waitFor(() => expect(localStorage.getItem("dsfav.sensor-live.interval")).toBe("5"));
    await act(async () => {
      const line = '{"sqi_valid":false,"bras_bouge":false,"rms_mg":4.32,"e_bf":5.28,"e_hf":6.00,"ratio_hf_bf":1.134}';
      streamController?.enqueue(new TextEncoder().encode(`${Array.from({ length: 5 }, () => line).join("\n")}\n`));
    });
    expect(await screen.findByText("4,32 mg")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("5 fenêtres reçues · 1 point enregistré")).toBeInTheDocument());
    await waitFor(() => expect(JSON.parse(sessionStorage.getItem("dsfav.sensor-live.rows.v2") ?? "[]")[0].sample).toBe(5));

    fireEvent.click(screen.getByRole("button", { name: "30 s" }));
    expect(screen.getByRole("button", { name: "30 s" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Augmenter la hauteur de Intensité vibratoire" }));
    expect(screen.getByText("400px")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Pleine largeur" })[0]);
    expect(screen.getByRole("button", { name: "Demi-largeur" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox", { name: "RMS et moyenne" }));
    expect(screen.queryByText("Intensité vibratoire")).not.toBeInTheDocument();
    expect(screen.queryByText("RMS moyen affiché")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Effacer les courbes" }));
    expect(await screen.findAllByText("Connectez l’ESP32 pour tracer les mesures reçues en direct.")).toHaveLength(1);
  });
});
