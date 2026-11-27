const { DataTypes } = require("sequelize");
const db = require("../config/database");

const Ticket = db.define("Ticket", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  reservationId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  ticketCode: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },

  status: {
    type: DataTypes.STRING,
    defaultValue: "valid",
  },
});

module.exports = Ticket;
