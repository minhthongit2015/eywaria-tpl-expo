import type { ConnectionLostLabels } from "./ConnectionLostLabels";

/** The shared default words; every form page's own labels constant spreads them. */
export const CONNECTION_LOST_LABELS: ConnectionLostLabels = {
  connectionLost: "We cannot reach the server. We keep trying to connect.",
  waiting: "Waiting for connection",
};
