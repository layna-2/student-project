const db = require('../config/database');

exports.getAllEvents = (req, res) => {
    const sql = 'SELECT * FROM events ORDER BY event_date ASC';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        res.status(200).json(results);
    });
};

exports.getMyEvents = (req, res) => {
    const sql = `
        SELECT events.*, event_attendees.registered_at
        FROM event_attendees
        JOIN events ON event_attendees.event_id = events.id
        WHERE event_attendees.user_id = ?
        ORDER BY events.event_date ASC
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        res.status(200).json(results);
    });
};

exports.attendEvent = (req, res) => {
    const eventId = req.params.id;
    const userId = req.user.id;

    db.query(
        'SELECT id FROM events WHERE id = ?',
        [eventId],
        (err, events) => {
            if (err) {
                return res.status(500).json({ message: err.message });
            }

            if (events.length === 0) {
                return res.status(404).json({ message: 'Event not found' });
            }

            db.query(
                'SELECT id FROM event_attendees WHERE user_id = ? AND event_id = ?',
                [userId, eventId],
                (err, attendees) => {
                    if (err) {
                        return res.status(500).json({ message: err.message });
                    }

                    if (attendees.length > 0) {
                        return res.status(409).json({
                            message: 'Already registered for this event'
                        });
                    }

                    db.query(
                        'INSERT INTO event_attendees (user_id, event_id) VALUES (?, ?)',
                        [userId, eventId],
                        (err) => {
                            if (err) {
                                return res.status(500).json({ message: err.message });
                            }

                            res.status(201).json({
                                message: 'Registered for event successfully'
                            });
                        }
                    );
                }
            );
        }
    );
};

exports.leaveEvent = (req, res) => {
    const sql = `
        DELETE FROM event_attendees
        WHERE user_id = ? AND event_id = ?
    `;

    db.query(sql, [req.user.id, req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Event registration not found'
            });
        }

        res.status(200).json({
            message: 'Event registration cancelled successfully'
        });
    });
};