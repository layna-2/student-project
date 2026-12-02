
const db = require('../config/database');
const crypto = require('crypto');

// Créer une réservation avec génération automatique du ticket
exports.createReservation = (req, res) => {
    const userId = req.user.id;
    const { eventId } = req.body;

    if (!eventId) {
        return res.status(400).json({
            message: 'Event ID is required'
        });
    }

    db.query(
        'SELECT id FROM events WHERE id = ?',
        [eventId],
        (err, events) => {
            if (err) {
                return res.status(500).json({ message: err.message });
            }

            if (events.length === 0) {
                return res.status(404).json({
                    message: 'Event not found'
                });
            }

            db.query(
                `SELECT id FROM reservations
                 WHERE userId = ? AND eventId = ?
                 AND status = 'confirmed'`,
                [userId, eventId],
                (err, existing) => {
                    if (err) {
                        return res.status(500).json({ message: err.message });
                    }

                    if (existing.length > 0) {
                        return res.status(409).json({
                            message: 'You already have a reservation for this event'
                        });
                    }

                    db.beginTransaction((err) => {
                        if (err) {
                            return res.status(500).json({ message: err.message });
                        }

                        const reservationSql = `
                            INSERT INTO reservations
                            (userId, eventId, reservationDate, status, createdAt, updatedAt)
                            VALUES (?, ?, NOW(), 'confirmed', NOW(), NOW())
                        `;

                        db.query(reservationSql, [userId, eventId], (err, result) => {
                            if (err) {
                                return db.rollback(() =>
                                    res.status(500).json({ message: err.message })
                                );
                            }

                            const reservationId = result.insertId;
                            const ticketCode = 'TICKET-' +
                                crypto.randomBytes(6).toString('hex').toUpperCase();

                            const ticketSql = `
                                INSERT INTO tickets
                                (reservationId, ticketCode, status, createdAt, updatedAt)
                                VALUES (?, ?, 'valid', NOW(), NOW())
                            `;

                            db.query(ticketSql, [reservationId, ticketCode], (err) => {
                                if (err) {
                                    return db.rollback(() =>
                                        res.status(500).json({ message: err.message })
                                    );
                                }

                                db.commit((err) => {
                                    if (err) {
                                        return db.rollback(() =>
                                            res.status(500).json({ message: err.message })
                                        );
                                    }

                                    res.status(201).json({
                                        message: 'Reservation created successfully',
                                        reservationId,
                                        ticketCode
                                    });
                                });
                            });
                        });
                    });
                }
            );
        }
    );
};

// Afficher les réservations de l'utilisateur connecté
exports.getReservations = (req, res) => {
    const sql = `
        SELECT reservations.*, tickets.ticketCode, tickets.status AS ticketStatus
        FROM reservations
        LEFT JOIN tickets ON reservations.id = tickets.reservationId
        WHERE reservations.userId = ?
        ORDER BY reservations.createdAt DESC
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        res.status(200).json(results);
    });
};

// Afficher une réservation précise
exports.getReservationById = (req, res) => {
    const sql = `
        SELECT reservations.*, tickets.ticketCode, tickets.status AS ticketStatus
        FROM reservations
        LEFT JOIN tickets ON reservations.id = tickets.reservationId
        WHERE reservations.id = ? AND reservations.userId = ?
    `;

    db.query(sql, [req.params.id, req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: 'Reservation not found'
            });
        }

        res.status(200).json(results[0]);
    });
};

// Annuler une réservation et son ticket
exports.cancelReservation = (req, res) => {
    const reservationId = req.params.id;
    const userId = req.user.id;

    db.query(
        `SELECT id, status FROM reservations
         WHERE id = ? AND userId = ?`,
        [reservationId, userId],
        (err, results) => {
            if (err) {
                return res.status(500).json({ message: err.message });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: 'Reservation not found'
                });
            }

            if (results[0].status === 'cancelled') {
                return res.status(400).json({
                    message: 'Reservation already cancelled'
                });
            }

            db.beginTransaction((err) => {
                if (err) {
                    return res.status(500).json({ message: err.message });
                }

                db.query(
                    `UPDATE reservations
                     SET status = 'cancelled', updatedAt = NOW()
                     WHERE id = ? AND userId = ?`,
                    [reservationId, userId],
                    (err) => {
                        if (err) {
                            return db.rollback(() =>
                                res.status(500).json({ message: err.message })
                            );
                        }

                        db.query(
                            `UPDATE tickets
                             SET status = 'cancelled', updatedAt = NOW()
                             WHERE reservationId = ?`,
                            [reservationId],
                            (err) => {
                                if (err) {
                                    return db.rollback(() =>
                                        res.status(500).json({ message: err.message })
                                    );
                                }

                                db.commit((err) => {
                                    if (err) {
                                        return db.rollback(() =>
                                            res.status(500).json({ message: err.message })
                                        );
                                    }

                                    res.status(200).json({
                                        message: 'Reservation cancelled successfully'
                                    });
                                });
                            }
                        );
                    }
                );
            });
        }
    );
};
