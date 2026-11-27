const Reservation = require("./Reservation");
const Ticket = require("./Ticket");

Reservation.hasOne(Ticket, {
  foreignKey: "reservationId",
});

Ticket.belongsTo(Reservation, {
  foreignKey: "reservationId",
});

module.exports = { Reservation, Ticket };
