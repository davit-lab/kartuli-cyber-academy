import type { TargetDefinition } from "@/data/types";
import type { GateState, HttpExchange } from "@/lib/targetEngine";

export interface MiniAppProps {
  target: TargetDefinition;
  path: string;
  gate: GateState;
  onNavigate: (path: string) => void;
  onExchange: (exchange: HttpExchange) => void;
  onFlag: (flag: string) => void;
  onGate: (gate: GateState) => void;
  onRepeater: (raw: string) => void;
}

export interface BrowserProps extends MiniAppProps {
  canBack: boolean;
  canForward: boolean;
  onBack: () => void;
  onForward: () => void;
  onRefresh: () => void;
}

export interface InspectorProps {
  target: TargetDefinition;
  gate: GateState;
  exchanges: HttpExchange[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onExchange: (exchange: HttpExchange) => void;
  onGate: (gate: GateState) => void;
  raw: string;
  onRaw: (raw: string) => void;
}
