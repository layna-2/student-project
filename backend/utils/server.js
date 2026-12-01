const express = require("express");
const cors = require("cors");

const app = express();
const port = 3001;

const { db } = require("./db");

const Event = require("../models/event.model");
const Venue = require("../models/venue.model");

const eventrouter = require("../routers/event.router");
const venuerouter = require("../routers/venue.router");

// Relation entre Event et Venue
Event.belongsTo(Venue, {
  foreignKey: "venueId",
  as: "venueDetails",
});

Venue.hasMany(Event, {
  foreignKey: "venueId",
  as: "events",
});

// Configuration CORS
app.use(
  cors({
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// Routes
app.use("/events", eventrouter);
app.use("/venues", venuerouter);

// Démarrage du serveur
async function startServer() {
  try {
    await db.authenticate();
    console.log("Database connected successfully");

    await Venue.sync();

    await Event.sync({ alter: true });

    console.log("Event and Venue tables checked successfully");

    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });

  } catch (err) {
    console.log("Error:", err.message);
  }
}

startServer();