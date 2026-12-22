const mongoose = require("mongoose");

// One CPU sample for one service
const metricSchema = new mongoose.Schema({
  service: {
    type: String,
    required: true,
  },
  cpu: {
    type: Number,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});


const Metric = mongoose.model("Metric", metricSchema);

module.exports = Metric;