const Metric = require("./models/Metric");
const Incident = require("./models/Incident");

/** MongoDB storage used by the monitor. */
module.exports = {
  saveMetric: (metric) => Metric.create(metric),
  findOpenIncident: (service) => Incident.findOne({ service, status: "open" }),
  openIncident: (metric) =>
    Incident.create({
      service: metric.service,
      message: `High CPU usage detected on ${metric.service}`,
      cpuAtIncident: metric.cpu,
    }),
  resolveIncident: (incident) => {
    incident.status = "resolved";
    incident.resolvedAt = new Date();
    return incident.save();
  },
};
