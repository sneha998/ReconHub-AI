const mongoose = require('mongoose')

const reportSchema = new mongoose.Schema({
  vulnerabilityType: {
    type: String,
    required: true
  },
  severity: {
    type: String,
    required: true
  },
  reportContent: {
    type: String,
    required: true
  }
}, {
  timestamps: true
})

module.exports = mongoose.model('Report', reportSchema)