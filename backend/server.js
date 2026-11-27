const db = require("./config/database");
db.authenticate()
  .then(() => {
    console.log("Database connected successfully!");
  })
  .catch((err) => {
    console.log("Database error:", err);
  });
const reservationRoutes = require("./routes/reservationRoutes");
app.use("/api/reservations", reservationRoutes);
const ticketRoutes = require("./routes/ticketRoutes");
app.use("/api/tickets", ticketRoutes);