const express = require("express");

const app = express();
const port = 3001;

const { db } = require("./db");
const Event = require("../models/event.model");
const eventrouter = require("../routers/event.router");

app.use(express.json());

app.use("/events", eventrouter);

async function startServer() {
  try {
    await db.authenticate();

    console.log("Database connected successfully");

    await Event.sync();

    console.log("Event table created successfully");

    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (err) {
    console.log("Error:", err.message);
  }
}

startServer();
