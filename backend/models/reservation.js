const { DataTypes } = require("sequelize");
const db = require("../config/database");

const Reservation = db.define("Reservation", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  eventId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  reservationDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },

  status: {
    type: DataTypes.STRING,
    defaultValue: "confirmed",
  },
});

module.exports = Reservation;
