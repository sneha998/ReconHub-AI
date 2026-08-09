const mongoose = require('mongoose')

mongoose.connect(process.env.MONGO_URL)

const connectDB =async()=>{
  try{
    await mongoose.connect(process.env.MONGO_URL)
    console.log('Connected to MongoDB')
  } catch (error) {
    console.error('Error connecting to MongoDB:', error)
    process.exit(1)
  }
}

module.exports = connectDB