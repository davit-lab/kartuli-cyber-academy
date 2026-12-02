import { labLameNest, labBorjomi } from "./labs-a";
import { labMtkvari, labCiphers, labLogs } from "./labs-b";
import { labAdOutpost, labApiVault, labContainerEscape, labPhishHook } from "./labs-c";
import { labKazbegiWifi, labMetroIncident, labOrbiCloud, labRustaviAd, labVakeBof } from "./labs-d";
import { labsInteractive } from "./labs-interactive";
import type { Lab } from "./types";

export const labs: Lab[] = [
  labLameNest,
  labBorjomi,
  labCiphers,
  labMtkvari,
  labLogs,
  labPhishHook,
  labApiVault,
  labAdOutpost,
  labContainerEscape,
  labRustaviAd,
  labKazbegiWifi,
  labOrbiCloud,
  labVakeBof,
  labMetroIncident,
  ...labsInteractive,
];
export const getLab = (id: string) => labs.find((l) => l.id === id);
