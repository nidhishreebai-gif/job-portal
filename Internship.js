const mongoose = require("mongoose");

const internshipSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  company: {
    type: String,
    required: true
  },
  description: String,
  skills_required: [String],
  duration: String, // e.g., "3 months", "6 months"
  stipend: String, // e.g., "₹10,000/month", "Unpaid"
  location: String,
  type: {
    type: String,
    enum: ["remote", "onsite", "hybrid"],
    default: "hybrid"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Internship", internshipSchema);
