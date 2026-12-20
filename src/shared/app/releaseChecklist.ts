export interface ReleaseGate {
  id: string;
  label: string;
  passed: boolean;
}

export function evaluateReleaseReadiness(gates: ReleaseGate[]): {
  ready: boolean;
  failedGates: string[];
} {
  const failedGates = gates.filter((g) => !g.passed).map((g) => g.id);
  return {
    ready: failedGates.length === 0,
    failedGates,
  };
}
