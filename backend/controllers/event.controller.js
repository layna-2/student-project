const Event = require("../models/event.model");
const Venue = require("../models/venue.model");
const { Op } = require("sequelize");

function isValidDate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);
  const testDate = new Date(Date.UTC(year, month - 1, day));

  return (
    testDate.getUTCFullYear() === year &&
    testDate.getUTCMonth() === month - 1 &&
    testDate.getUTCDate() === day
  );
}

function isValidCapacity(capacity) {
  return (
    capacity !== "" &&
    capacity !== null &&
    capacity !== undefined &&
    Number.isInteger(Number(capacity)) &&
    Number(capacity) > 0
  );
}

function isValidVenueId(venueId) {
  return (
    venueId !== "" &&
    venueId !== null &&
    venueId !== undefined &&
    Number.isInteger(Number(venueId)) &&
    Number(venueId) > 0
  );
}

const eventcontroller = {
  showall: async (req, res) => {
    try {
      const events = await Event.findAll({
        include: [
          {
            model: Venue,
            as: "venueDetails",
            required: false,
          },
        ],
      });

      res.status(200).json(events);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  create: async (req, res) => {
    try {
      const { title, description, date, category, venueId, capacity } =
        req.body;

      if (
        typeof title !== "string" ||
        !title.trim() ||
        typeof category !== "string" ||
        !category.trim() ||
        !date ||
        !isValidDate(date) ||
        !isValidVenueId(venueId) ||
        !isValidCapacity(capacity)
      ) {
        return res.status(400).json({
          message: "Please fill in all required fields correctly",
        });
      }

      const venue = await Venue.findByPk(Number(venueId));

      if (!venue) {
        return res.status(404).json({
          message: "Venue not found",
        });
      }

      if (Number(capacity) > venue.capacity) {
        return res.status(400).json({
          message: `Event capacity cannot exceed venue capacity (${venue.capacity})`,
        });
      }

      const event = await Event.create({
        title: title.trim(),
        description,
        date,
        category: category.trim(),
        venue: venue.name,
        venueId: venue.id,
        capacity: Number(capacity),
      });

      res.status(201).json(event);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  showone: async (req, res) => {
    try {
      const event = await Event.findByPk(req.params.id, {
        include: [
          {
            model: Venue,
            as: "venueDetails",
            required: false,
          },
        ],
      });

      if (!event) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      res.status(200).json(event);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  update: async (req, res) => {
    try {
      const event = await Event.findByPk(req.params.id);

      if (!event) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      const { title, description, date, category, venue, venueId, capacity } =
        req.body;

      if (title !== undefined && (typeof title !== "string" || !title.trim())) {
        return res.status(400).json({
          message: "Invalid title",
        });
      }

      if (
        category !== undefined &&
        (typeof category !== "string" || !category.trim())
      ) {
        return res.status(400).json({
          message: "Invalid category",
        });
      }

      if (date !== undefined && !isValidDate(date)) {
        return res.status(400).json({
          message: "Invalid event date",
        });
      }

      if (capacity !== undefined && !isValidCapacity(capacity)) {
        return res.status(400).json({
          message: "Capacity must be a positive integer",
        });
      }

      if (venueId !== undefined && !isValidVenueId(venueId)) {
        return res.status(400).json({
          message: "Invalid venue",
        });
      }

      const updates = {};

      if (title !== undefined) updates.title = title.trim();
      if (description !== undefined) updates.description = description;
      if (date !== undefined) updates.date = date;
      if (category !== undefined) updates.category = category.trim();

      let selectedVenue = null;

      if (venueId !== undefined) {
        selectedVenue = await Venue.findByPk(Number(venueId));

        if (!selectedVenue) {
          return res.status(404).json({
            message: "Venue not found",
          });
        }

        updates.venueId = selectedVenue.id;
        updates.venue = selectedVenue.name;
      } else if (event.venueId) {
        selectedVenue = await Venue.findByPk(event.venueId);
      }

      const newCapacity =
        capacity !== undefined ? Number(capacity) : event.capacity;

      if (selectedVenue && newCapacity > selectedVenue.capacity) {
        return res.status(400).json({
          message: `Event capacity cannot exceed venue capacity (${selectedVenue.capacity})`,
        });
      }

      if (capacity !== undefined) {
        updates.capacity = Number(capacity);
      }

      if (venue !== undefined && venueId === undefined && !event.venueId) {
        if (typeof venue !== "string" || !venue.trim()) {
          return res.status(400).json({
            message: "Invalid venue",
          });
        }

        updates.venue = venue.trim();
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: "No data provided for update",
        });
      }

      await event.update(updates);

      res.status(200).json(event);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  remove: async (req, res) => {
    try {
      const event = await Event.findByPk(req.params.id);

      if (!event) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      await event.destroy();

      res.status(200).json({
        message: "Event deleted successfully",
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  search: async (req, res) => {
    try {
      const { keyword, date, category } = req.query;

      if (keyword !== undefined && typeof keyword !== "string") {
        return res.status(400).json({
          message: "Invalid keyword",
        });
      }

      if (category !== undefined && typeof category !== "string") {
        return res.status(400).json({
          message: "Invalid category",
        });
      }

      if (date !== undefined && !isValidDate(date)) {
        return res.status(400).json({
          message: "Invalid search date",
        });
      }

      const where = {};

      if (keyword && keyword.trim()) {
        where[Op.or] = [
          {
            title: {
              [Op.like]: `%${keyword.trim()}%`,
            },
          },
          {
            description: {
              [Op.like]: `%${keyword.trim()}%`,
            },
          },
        ];
      }

      if (date) {
        where.date = date;
      }

      if (category) {
        where.category = category;
      }

      const events = await Event.findAll({
        where,
        include: [
          {
            model: Venue,
            as: "venueDetails",
            required: false,
          },
        ],
      });

      res.status(200).json(events);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },
};

module.exports = eventcontroller;
