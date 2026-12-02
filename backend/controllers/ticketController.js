
const db = require('../config/database');

exports.getMyTickets = (req, res) => {
    const sql = `
        SELECT
            t.id,
            t.ticketCode,
            t.status,
            t.createdAt,
            r.id AS reservationId,
            r.eventId,
            e.title AS eventTitle,
            e.event_date,
            e.location
        FROM tickets t
        JOIN reservations r ON t.reservationId = r.id
        JOIN events e ON r.eventId = e.id
        WHERE r.userId = ?
        ORDER BY t.createdAt DESC
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        res.status(200).json(results);
    });
};

