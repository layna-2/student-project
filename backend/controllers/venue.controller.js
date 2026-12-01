const Venue = require("../models/venue.model");

const venuecontroller = {
  showall: async (req, res) => {
    try {
      const venues = await Venue.findAll({
        order: [["name", "ASC"]],
      });

      res.status(200).json(venues);
    } catch (err) {
      res.status(500).json({
        message: err.message,
      });
    }
  },
};

module.exports = venuecontroller;
