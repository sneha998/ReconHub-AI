require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./src/db/db");
const routes = require("./src/routes/routes");

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use("/api", routes);

app.get("/", (req, res) => {
  res.send("ReconHub API Running ");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server Running On Port ${PORT}`);
});