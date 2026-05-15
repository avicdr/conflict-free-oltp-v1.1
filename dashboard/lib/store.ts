import { create } from 'zustand';
import { WS } from './api';

export interface PeerState {
  id: string;
  online: boolean;
  op_count: number;
  snapshot_hash: string;
  user_count: number;
  order_count: number;
  last_sync: string | null;
}

export interface ConflictRecord {
  id: string;
  table: string;
  col?: string;
  row?: string;
  peer_a?: string;
  peer_b?: string;
  winner?: string;
  final_write?: string;
  simple?: string;
  policy?: string;
  type_label?: string;
  timestamp: number;
}

export interface TimelineEvent {
  id: string;
  type: string;
  peer?: string;
  from?: string;
  to?: string;
  sql?: string;
  timestamp: number;
  data?: Record<string, unknown>;
}

export interface ConvergenceState {
  converged: boolean;
  hashes: Record<string, string>;
}

interface Store {
  peers: Record<string, PeerState>;
  events: TimelineEvent[];
  conflicts: ConflictRecord[];
  convergence: ConvergenceState;
  chaosActive: boolean;
  selectedPeer: string;
  scenarioRunning: string | null;
  ws: WebSocket | null;

  setPeers: (peers: PeerState[]) => void;
  updatePeer: (peer: PeerState) => void;
  removePeer: (id: string) => void;
  addEvent: (event: TimelineEvent) => void;
  addConflict: (c: ConflictRecord) => void;
  setConvergence: (c: ConvergenceState) => void;
  setChaos: (v: boolean) => void;
  setSelectedPeer: (id: string) => void;
  setScenario: (s: string | null) => void;
  connectWs: () => void;
  disconnectWs: () => void;
}

let eventId = 0;
const nextId = () => `e${++eventId}`;

export const useStore = create<Store>((set, get) => ({
  peers: {},
  events: [],
  conflicts: [],
  convergence: { converged: false, hashes: {} },
  chaosActive: false,
  selectedPeer: 'P0',
  scenarioRunning: null,
  ws: null,

  setPeers: (peers) =>
    set({ peers: Object.fromEntries(peers.map((p) => [p.id, p])) }),

  updatePeer: (peer) =>
    set((s) => ({ peers: { ...s.peers, [peer.id]: peer } })),

  removePeer: (id) =>
    set((s) => {
      const next = { ...s.peers };
      delete next[id];
      return { peers: next };
    }),

  addEvent: (event) =>
    set((s) => ({ events: [event, ...s.events].slice(0, 200) })),

  addConflict: (c) =>
    set((s) => ({ conflicts: [c, ...s.conflicts].slice(0, 50) })),

  setConvergence: (c) => set({ convergence: c }),
  setChaos: (v) => set({ chaosActive: v }),
  setSelectedPeer: (id) => set({ selectedPeer: id }),
  setScenario: (s) => set({ scenarioRunning: s }),

  connectWs: () => {
    const existing = get().ws;
    if (existing) existing.close();

    const ws = new WebSocket(WS);

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        const { type, ...rest } = msg;

        switch (type) {
          case 'init':
            get().setPeers(msg.peers);
            break;

          case 'heartbeat':
          case 'state_update':
            if (rest.state) get().updatePeer(rest.state as PeerState);
            break;

          case 'peer_removed':
            get().removePeer(rest.peer);
            get().addEvent({ id: nextId(), type, timestamp: Date.now(), data: rest });
            break;

          case 'peer_status':
            get().updatePeer({ ...get().peers[rest.peer], online: rest.online });
            break;

          case 'convergence':
            get().setConvergence({ converged: rest.converged, hashes: rest.hashes });
            break;

          case 'conflict_detected':
            get().addConflict({ id: nextId(), ...rest, timestamp: Date.now() });
            get().addEvent({ id: nextId(), type, timestamp: Date.now(), data: rest });
            break;

          case 'scenario_start':
            get().setScenario(rest.name);
            get().addEvent({ id: nextId(), type, timestamp: Date.now(), data: rest });
            break;

          case 'scenario_done':
            get().setScenario(null);
            get().addEvent({ id: nextId(), type, timestamp: Date.now(), data: rest });
            break;

          default:
            get().addEvent({ id: nextId(), type, timestamp: Date.now(), ...rest, data: rest });
            break;
        }
      } catch {}
    };

    ws.onclose = () => set({ ws: null });
    set({ ws });
  },

  disconnectWs: () => {
    get().ws?.close();
    set({ ws: null });
  },
}));
