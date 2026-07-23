// Pure function, no DB access — pattern adapted from a prior project's device-clustering
// detector (same "DETECTION ONLY" framing). Clusters accounts by shared client-supplied device
// id; a cluster at or above the threshold is a signal, never itself an action.
//
// Threshold is a hardcoded magic number for now, same as Volume 2's locked T3/Emergency
// thresholds — candidate for the Internal Rule Engine (Volume 8 §5) once that exists.
export const SHARED_DEVICE_THRESHOLD = 3;

export interface DeviceSessionInput {
  accountId: string;
  deviceId: string;
}

export interface SharedDeviceFlag {
  deviceId: string;
  accountIds: string[];
}

export function detectSharedDevice(sessions: DeviceSessionInput[]): SharedDeviceFlag[] {
  const byDevice = new Map<string, Set<string>>();

  for (const s of sessions) {
    if (!s.deviceId) continue;
    const set = byDevice.get(s.deviceId) ?? new Set<string>();
    set.add(s.accountId);
    byDevice.set(s.deviceId, set);
  }

  const flags: SharedDeviceFlag[] = [];
  for (const [deviceId, accountIds] of byDevice) {
    if (accountIds.size >= SHARED_DEVICE_THRESHOLD) {
      flags.push({ deviceId, accountIds: [...accountIds] });
    }
  }
  return flags;
}
