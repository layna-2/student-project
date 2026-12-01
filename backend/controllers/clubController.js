const db = require('../config/database');

exports.getAllClubs = (req, res) => {
    const sql = 'SELECT * FROM clubs';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        res.status(200).json(results);
    });
};

exports.getClubById = (req, res) => {
    const sql = 'SELECT * FROM clubs WHERE id = ?';

    db.query(sql, [req.params.id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: 'Club not found' });
        }

        res.status(200).json(results[0]);
    });
};

exports.joinClub = (req, res) => {
    const clubId = req.params.id;
    const userId = req.user.id;

    db.query(
        'SELECT id FROM clubs WHERE id = ?',
        [clubId],
        (err, clubs) => {
            if (err) {
                return res.status(500).json({ message: err.message });
            }

            if (clubs.length === 0) {
                return res.status(404).json({ message: 'Club not found' });
            }

            db.query(
                'SELECT id FROM memberships WHERE user_id = ? AND club_id = ?',
                [userId, clubId],
                (err, memberships) => {
                    if (err) {
                        return res.status(500).json({ message: err.message });
                    }

                    if (memberships.length > 0) {
                        return res.status(409).json({
                            message: 'Already a member of this club'
                        });
                    }

                    db.query(
                        'INSERT INTO memberships (user_id, club_id) VALUES (?, ?)',
                        [userId, clubId],
                        (err) => {
                            if (err) {
                                return res.status(500).json({ message: err.message });
                            }

                            res.status(201).json({
                                message: 'Joined club successfully'
                            });
                        }
                    );
                }
            );
        }
    );
};

exports.leaveClub = (req, res) => {
    const sql = 'DELETE FROM memberships WHERE user_id = ? AND club_id = ?';

    db.query(sql, [req.user.id, req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Membership not found'
            });
        }

        res.status(200).json({
            message: 'Left club successfully'
        });
    });
};

exports.getMyClubs = (req, res) => {
    const sql = `
        SELECT clubs.*, memberships.joined_at
        FROM memberships
        JOIN clubs ON memberships.club_id = clubs.id
        WHERE memberships.user_id = ?
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        res.status(200).json(results);
    });
};