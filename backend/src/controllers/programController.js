const Program = require("../models/Program");

const getPrograms = async(req,res)=>
{
  try{
    const programs = await Program.find();
    res.json(programs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

const createPrograms = async(req,res)=>
{
  try{
    const program = new Program(req.body);
    await program.save();
    res.status(201).json(program);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

const updatePrograms = async(req,res)=>{
  try{
    const updateProgram = await Program.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updateProgram);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

const deletePrograms = async(req,res)=>{
  try{
    const deletePrograms = await Program.findByIdAndDelete(req.params.id);
    res.json(deletePrograms);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

module.exports={
  getPrograms,
  createPrograms,
  updatePrograms,
  deletePrograms
}

