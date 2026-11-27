const { Ticket, Reservation } = require("../models/associations");
exports.getMyTickets = async (req, res) => {
    try {
        const { userId } = req.params;

        const tickets = await Ticket.findAll({
            include: [{
                model: Reservation,
                where: { userId: userId }
            }]
        });

        res.status(200).json({
            message: "Tickets retrieved successfully",
            tickets
        });

    } catch (error) {
        res.status(500).json({
            message: "Error retrieving tickets",
            error: error.message
        });
    }
};