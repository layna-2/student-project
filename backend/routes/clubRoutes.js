const express = require('express');
const router = express.Router();

const clubController = require('../controllers/clubController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', clubController.getAllClubs);
router.get('/my-clubs', authMiddleware, clubController.getMyClubs);
router.get('/:id', clubController.getClubById);
router.post('/:id/join', authMiddleware, clubController.joinClub);
router.delete('/:id/leave', authMiddleware, clubController.leaveClub);

module.exports = router;