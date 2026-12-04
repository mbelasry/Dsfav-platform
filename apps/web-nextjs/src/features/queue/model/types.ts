import type { components } from "@dsfav/shared-types";

export type ClinicalStatus = components["schemas"]["Status"];
export type ApiQueueItem = components["schemas"]["QueueItem"] & {
  deviceSerial?: string | null;
  rmsG?: number | null;
  dominantFreqHz?: number | null;
  deviationScore?: number | null;
  rmsMs2?: number | null;
  centroideHz?: number | null;
};
