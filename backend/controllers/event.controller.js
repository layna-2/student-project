
const Event = require("../models/event.model");
const { Op } = require("sequelize");

// Vérifier si la date est valide
function isValidDate(date) {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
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

// Vérifier la capacité
function isValidCapacity(capacity) {
  return (
    capacity !== "" &&
    capacity !== null &&
    capacity !== undefined &&
    Number.isInteger(Number(capacity)) &&
    Number(capacity) > 0
  );
}

const eventcontroller = {

  // Afficher tous les événements
  showall: async (req, res) => {
    try {
      const events = await Event.findAll();
      res.status(200).json(events);

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Ajouter un événement
  create: async (req, res) => {
    try {
      const {
        title,
        description,
        date,
        category,
        venue,
        capacity
      } = req.body;

      if (
        typeof title !== "string" || !title.trim() ||
        typeof category !== "string" || !category.trim() ||
        typeof venue !== "string" || !venue.trim() ||
        !date ||
        !isValidCapacity(capacity)
      ) {
        return res.status(400).json({
          message: "Please fill in all required fields correctly"
        });
      }

      if (!isValidDate(date)) {
        return res.status(400).json({
          message: "Invalid event date"
        });
      }

      const event = await Event.create({
        title: title.trim(),
        description,
        date,
        category: category.trim(),
        venue: venue.trim(),
        capacity: Number(capacity)
      });

      res.status(201).json(event);

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Afficher un événement par ID
  showone: async (req, res) => {
    try {
      const event = await Event.findByPk(req.params.id);

      if (!event) {
        return res.status(404).json({
          message: "Event not found"
        });
      }

      res.status(200).json(event);

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Modifier un événement
  update: async (req, res) => {
    try {
      const event = await Event.findByPk(req.params.id);

      if (!event) {
        return res.status(404).json({
          message: "Event not found"
        });
      }

      const {
        title,
        description,
        date,
        category,
        venue,
        capacity
      } = req.body;

      if (
        title !== undefined &&
        (typeof title !== "string" || !title.trim())
      ) {
        return res.status(400).json({
          message: "Invalid title"
        });
      }

      if (
        category !== undefined &&
        (typeof category !== "string" || !category.trim())
      ) {
        return res.status(400).json({
          message: "Invalid category"
        });
      }

      if (
        venue !== undefined &&
        (typeof venue !== "string" || !venue.trim())
      ) {
        return res.status(400).json({
          message: "Invalid venue"
        });
      }

      if (date !== undefined && !isValidDate(date)) {
        return res.status(400).json({
          message: "Invalid event date"
        });
      }

      if (
        capacity !== undefined &&
        !isValidCapacity(capacity)
      ) {
        return res.status(400).json({
          message: "Capacity must be a positive integer"
        });
      }

      const updates = {};

      if (title !== undefined) updates.title = title.trim();
      if (description !== undefined) updates.description = description;
      if (date !== undefined) updates.date = date;
      if (category !== undefined) updates.category = category.trim();
      if (venue !== undefined) updates.venue = venue.trim();
      if (capacity !== undefined) updates.capacity = Number(capacity);

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: "No data provided for update"
        });
      }

      await event.update(updates);

      res.status(200).json(event);

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Supprimer un événement
  remove: async (req, res) => {
    try {
      const event = await Event.findByPk(req.params.id);

      if (!event) {
        return res.status(404).json({
          message: "Event not found"
        });
      }

      await event.destroy();

      res.status(200).json({
        message: "Event deleted successfully"
      });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Recherche et filtrage
  search: async (req, res) => {
    try {
      const { keyword, date, category } = req.query;

      if (
        keyword !== undefined &&
        typeof keyword !== "string"
      ) {
        return res.status(400).json({
          message: "Invalid keyword"
        });
      }

      if (
        category !== undefined &&
        typeof category !== "string"
      ) {
        return res.status(400).json({
          message: "Invalid category"
        });
      }

      if (date !== undefined && !isValidDate(date)) {
        return res.status(400).json({
          message: "Invalid search date"
        });
      }

      const where = {};

      if (keyword && keyword.trim()) {
        where[Op.or] = [
          {
            title: {
              [Op.like]: `%${keyword.trim()}%`
            }
          },
          {
            description: {
              [Op.like]: `%${keyword.trim()}%`
            }
          }
        ];
      }

      if (date) {
        where.date = date;
      }

      if (category) {
        where.category = category;
      }

      const events = await Event.findAll({ where });

      res.status(200).json(events);

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

};

module.exports = eventcontroller;
