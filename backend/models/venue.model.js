const { DataTypes } = require("sequelize");
const { db } = require("../utils/db");

const Venue = db.define(
  "Venue",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    capacity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
  },
  {
    tableName: "venues",
    timestamps: true,
  }
);

module.exports = Venue;
