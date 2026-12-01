const db = require('../config/database');

exports.getProfile = (req, res) => {
    const sql = `
        SELECT id, firstname, lastname, email, bio, profile_picture, created_at
        FROM users
        WHERE id = ?
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json(results[0]);
    });
};

exports.updateProfile = (req, res) => {
    const { firstname, lastname, email, bio, profile_picture } = req.body;

    if (!firstname || !lastname || !email) {
        return res.status(400).json({
            message: 'Firstname, lastname and email are required'
        });
    }

    const sql = `
        UPDATE users
        SET firstname = ?, lastname = ?, email = ?, bio = ?, profile_picture = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            firstname,
            lastname,
            email,
            bio || null,
            profile_picture || null,
            req.user.id
        ],
        (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({
                        message: 'Email already exists'
                    });
                }

                return res.status(500).json({ message: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'User not found' });
            }

            res.status(200).json({
                message: 'Profile updated successfully'
            });
        }
    );
};

exports.deleteProfile = (req, res) => {
    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }

        db.query(
            'DELETE FROM memberships WHERE user_id = ?',
            [req.user.id],
            (err) => {
                if (err) {
                    return db.rollback(() => {
                        res.status(500).json({ message: err.message });
                    });
                }

                db.query(
                    'DELETE FROM event_attendees WHERE user_id = ?',
                    [req.user.id],
                    (err) => {
                        if (err) {
                            return db.rollback(() => {
                                res.status(500).json({ message: err.message });
                            });
                        }

                        db.query(
                            'DELETE FROM users WHERE id = ?',
                            [req.user.id],
                            (err, result) => {
                                if (err) {
                                    return db.rollback(() => {
                                        res.status(500).json({ message: err.message });
                                    });
                                }

                                if (result.affectedRows === 0) {
                                    return db.rollback(() => {
                                        res.status(404).json({ message: 'User not found' });
                                    });
                                }

                                db.commit((err) => {
                                    if (err) {
                                        return db.rollback(() => {
                                            res.status(500).json({ message: err.message });
                                        });
                                    }

                                    res.status(200).json({
                                        message: 'Profile deleted successfully'
                                    });
                                });
                            }
                        );
                    }
                );
            }
        );
    });
};