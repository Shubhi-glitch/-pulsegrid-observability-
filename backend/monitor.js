/**
 * Samples every service on one shared clock, however many dashboards are connected,
 * and opens or resolves incidents as CPU crosses the alert threshold.
 */
const SERVICES = [
  { name: "Service A", baseLoad: 30 },
  { name: "Service B", baseLoad: 50 },
  { name: "Service C", baseLoad: 75 },
];

const LIMITS = { threshold: [50, 95], intervalSeconds: [1, 10] };

function simulateCpu(baseLoad, random = Math.random) {
  const cpu = baseLoad + Math.floor(random() * 40) - 20;
  return Math.max(0, Math.min(100, cpu));
}

class Monitor {
  /** store: { saveMetric, findOpenIncident, openIncident, resolveIncident }, emit: (event, payload) => void */
  constructor({ store, emit, services = SERVICES, random = Math.random }) {
    Object.assign(this, { store, emit, services, random });
    this.settings = { threshold: 80, intervalSeconds: 2 };
    this.timer = null;
    this.busy = false;
  }

  updateSettings(changes) {
    const next = { ...this.settings };
    for (const [key, [min, max]] of Object.entries(LIMITS)) {
      if (changes?.[key] === undefined) continue;
      const value = changes[key];
      if (!Number.isInteger(value) || value < min || value > max) {
        throw new RangeError(`${key} must be a whole number from ${min} to ${max}`);
      }
      next[key] = value;
    }
    const intervalChanged = next.intervalSeconds !== this.settings.intervalSeconds;
    this.settings = next;
    if (intervalChanged && this.timer) this.start();
    return this.settings;
  }

  start() {
    this.stop();
    this.timer = setInterval(() => this.tick(), this.settings.intervalSeconds * 1000);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
  }

  async tick() {
    if (this.busy) return; // a slow database must not let two samples open the same incident
    this.busy = true;
    try {
      for (const service of this.services) {
        await this.record({
          service: service.name,
          cpu: simulateCpu(service.baseLoad, this.random),
          timestamp: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.error("Monitor error:", err.message);
    } finally {
      this.busy = false;
    }
  }

  async record(metric) {
    const { threshold } = this.settings;
    this.emit("metric-update", { ...metric, threshold });
    await this.store.saveMetric(metric);

    const open = await this.store.findOpenIncident(metric.service);
    if (metric.cpu > threshold && !open) {
      this.emit("incident-alert", await this.store.openIncident(metric));
    } else if (metric.cpu <= threshold && open) {
      this.emit("incident-resolved", await this.store.resolveIncident(open));
    }
  }
}

module.exports = { Monitor, SERVICES, simulateCpu };
