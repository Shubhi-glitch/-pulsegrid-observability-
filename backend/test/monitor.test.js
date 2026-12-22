const test = require("node:test");
const assert = require("node:assert/strict");
const { Monitor, simulateCpu } = require("../monitor");

function setup() {
  const events = [];
  const incidents = [];
  const store = {
    saveMetric: async () => {},
    findOpenIncident: async (service) => incidents.find((i) => i.service === service && i.status === "open"),
    openIncident: async (m) => {
      const incident = { service: m.service, cpuAtIncident: m.cpu, status: "open" };
      incidents.push(incident);
      return incident;
    },
    resolveIncident: async (i) => Object.assign(i, { status: "resolved" }),
  };
  const monitor = new Monitor({ store, emit: (name, payload) => events.push([name, payload]) });
  return { monitor, events, incidents };
}
const names = (events) => events.map(([name]) => name).filter((n) => n !== "metric-update");

test("opens one incident while CPU stays high, then resolves it", async () => {
  const { monitor, events, incidents } = setup();
  for (const cpu of [85, 92, 88, 60]) await monitor.record({ service: "A", cpu });
  assert.deepEqual(names(events), ["incident-alert", "incident-resolved"]);
  assert.equal(incidents.length, 1);
});

test("CPU exactly at the threshold is not an alert", async () => {
  const { monitor, events } = setup();
  await monitor.record({ service: "A", cpu: 80 });
  assert.deepEqual(names(events), []);
});

test("a changed threshold applies to the next sample", async () => {
  const { monitor, events } = setup();
  monitor.updateSettings({ threshold: 60 });
  await monitor.record({ service: "A", cpu: 65 });
  assert.deepEqual(names(events), ["incident-alert"]);
});

test("rejects settings out of range and keeps the old ones", () => {
  const { monitor } = setup();
  for (const bad of [{ threshold: 20 }, { threshold: "80" }, { intervalSeconds: 0 }]) {
    assert.throws(() => monitor.updateSettings(bad), RangeError);
  }
  assert.deepEqual(monitor.settings, { threshold: 80, intervalSeconds: 2 });
});

test("overlapping ticks do not both run", async () => {
  const { monitor, events } = setup();
  await Promise.all([monitor.tick(), monitor.tick()]);
  assert.equal(events.filter(([n]) => n === "metric-update").length, 3);
});

test("simulated CPU stays between 0 and 100", () => {
  assert.equal(simulateCpu(0, () => 0), 0);
  assert.equal(simulateCpu(100, () => 0.99), 100);
});
