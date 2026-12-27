import { domainEventBus } from '../domain-event-bus.js';

export const telemetryAlertHistory = [];

export function registerTelemetryAlertListener() {
  domainEventBus.on('TELEMETRY_THRESHOLD_EXCEEDED', (payload) => {
    const action =
      payload.actionTaken ||
      (payload.severity === 'CRITICAL'
        ? 'AUTOMATED_SHUTDOWN_PROTECTION_ENGAGED'
        : 'DISPATCH_STEWARD_ALERT_NOTIFICATION');
    const alertRecord = {
      id: `alert-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      metric: payload.metric,
      currentValue: payload.currentValue,
      threshold: payload.threshold,
      severity: payload.severity,
      actionTaken: action,
      timestamp: new Date().toISOString(),
    };
    telemetryAlertHistory.unshift(alertRecord);
    if (telemetryAlertHistory.length > 100) {
      telemetryAlertHistory.pop();
    }
    console.warn(
      `[EventBus:TelemetryAlert] [${payload.severity}] ${payload.metric} reached ${payload.currentValue} (Threshold: ${payload.threshold}). Safety Action: ${action}`,
    );
  });
}
