const { Reservation, Ticket } = require("../models/associations");

exports.createReservation = async (req, res) => {
    try {
        const { userId, eventId } = req.body;

        // Create reservation
        const reservation = await Reservation.create({
            userId,
            eventId
        });

        // Generate ticket
        const ticket = await Ticket.create({
            reservationId: reservation.id,
            ticketCode: "TICKET-" + Date.now()
        });

        res.status(201).json({
            message: "Reservation and Ticket created successfully",
            reservation,
            ticket
        });

    } catch (error) {
        res.status(500).json({
            message: "Error",
            error: error.message
        });
    }
};
const { Reservation, Ticket } = require("../models/associations");

exports.createReservation = async (req, res) => {
    try {
        const { userId, eventId } = req.body;

        // Create reservation
        const reservation = await Reservation.create({
            userId,
            eventId
        });

        // Generate ticket
        const ticket = await Ticket.create({
            reservationId: reservation.id,
            ticketCode: "TICKET-" + Date.now()
        });

        res.status(201).json({
            message: "Reservation and Ticket created successfully",
            reservation,
            ticket
        });

    } catch (error) {
        res.status(500).json({
            message: "Error",
            error: error.message
        });
    }
};
exports.cancelReservation = async (req, res) => {
    try {
        const { id } = req.params;

        const reservation = await Reservation.findByPk(id);

        if (!reservation) {
            return res.status(404).json({
                message: "Reservation not found"
            });
        }

        reservation.status = "cancelled";
        await reservation.save();

        const ticket = await Ticket.findOne({
            where: { reservationId: id }
        });

        if (ticket) {
            ticket.status = "cancelled";
            await ticket.save();
        }

        res.json({
            message: "Reservation cancelled successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};
exports.getReservations = async (req, res) => {
    try {
        const reservations = await Reservation.findAll();

        res.status(200).json({
            message: "Reservations retrieved successfully",
            reservations
        });

    } catch (error) {
        res.status(500).json({
            message: "Error retrieving reservations",
            error: error.message
        });
    }
};
exports.updateReservation = async (req, res) => {
    try {
        const { id } = req.params;
        const { eventId } = req.body;

        const reservation = await Reservation.findByPk(id);

        if (!reservation) {
            return res.status(404).json({
                message: "Reservation not found"
            });
        }

        if (reservation.status === "cancelled") {
            return res.status(400).json({
                message: "Cannot update a cancelled reservation"
            });
        }

        reservation.eventId = eventId;

        await reservation.save();

        res.status(200).json({
            message: "Reservation updated successfully",
            reservation
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating reservation",
            error: error.message
        });
    }
};