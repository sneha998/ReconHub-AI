const mongoose = require('mongoose')

const programSchema = new mongoose.Schema({
  programName: {
    type: String,
    required: true
  },
  platform: {
    type: String,
    required: true
  },
  scopeSize:{
    type:String,
    required:true,
  },
  reward:{
    type:String,
    required:true
  },
  status:{
    type:String,
    enum: ["Active", "Paused"],
      default: "Active",
  }
},
  {
    timestamps:true,
  }
);

module.exports =mongoose.model('Program', programSchema);
