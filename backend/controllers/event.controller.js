const Event = require("../models/event.model");
const { Op } = require("sequelize");

const eventcontroller = {
  showall: async (req, res) => {
    try {
      const events = await Event.findAll();
      res.status(200).json(events);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  create: async (req, res) => {
    try {
      const { title, description, date, category, venue, capacity } = req.body;

      if (!title || !date || !category || !venue || !capacity) {
        return res.status(400).json({
          message: "Please fill in all required fields",
        });
      }

      if (isNaN(Date.parse(date))) {
        return res.status(400).json({
          message: "Invalid event date",
        });
      }

      if (!Number.isInteger(Number(capacity)) || Number(capacity) <= 0) {
        return res.status(400).json({
          message: "Capacity must be a positive integer",
        });
      }

      const event = await Event.create({
        title,
        description,
        date,
        category,
        venue,
        capacity,
      });

      res.status(201).json(event);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  showone: async (req, res) => {
    try {
      const id = req.params.id;

      const event = await Event.findByPk(id);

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
      const id = req.params.id;

      const event = await Event.findByPk(id);

      if (!event) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      const { title, description, date, category, venue, capacity } = req.body;

      // Vérifier le titre
      if (title !== undefined && (typeof title !== "string" || !title.trim())) {
        return res.status(400).json({
          message: "Title is required",
        });
      }

      // Vérifier la catégorie
      if (
        category !== undefined &&
        (typeof category !== "string" || !category.trim())
      ) {
        return res.status(400).json({
          message: "Category is required",
        });
      }

      // Vérifier la date
      if (date !== undefined && isNaN(Date.parse(date))) {
        return res.status(400).json({
          message: "Invalid event date",
        });
      }

      // Vérifier la capacité
      if (
        capacity !== undefined &&
        (!Number.isInteger(Number(capacity)) || Number(capacity) <= 0)
      ) {
        return res.status(400).json({
          message: "Capacity must be a positive integer",
        });
      }

      // Vérifier le lieu
      if (venue !== undefined && (typeof venue !== "string" || !venue.trim())) {
        return res.status(400).json({
          message: "Venue is required",
        });
      }

      // Préparer les données à modifier
      const updates = {};

      if (title !== undefined) updates.title = title.trim();
      if (description !== undefined) updates.description = description;
      if (date !== undefined) updates.date = date;
      if (category !== undefined) updates.category = category.trim();
      if (venue !== undefined) updates.venue = venue.trim();
      if (capacity !== undefined) updates.capacity = Number(capacity);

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
      const id = req.params.id;

      const event = await Event.findByPk(id);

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

      if (date && isNaN(Date.parse(date))) {
        return res.status(400).json({
          message: "Invalid search date",
        });
      }

      const where = {};

      if (keyword) {
        where[Op.or] = [
          { title: { [Op.like]: `%${keyword}%` } },
          { description: { [Op.like]: `%${keyword}%` } },
        ];
      }

      if (date) {
        where.date = date;
      }

      if (category) {
        where.category = category;
      }

      const events = await Event.findAll({
        where: where,
      });

      res.status(200).json(events);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },
};

module.exports = eventcontroller;
