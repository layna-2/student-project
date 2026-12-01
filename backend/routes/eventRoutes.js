const express = require('express');
const router = express.Router();

const eventController = require('../controllers/eventController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', eventController.getAllEvents);
router.get('/my-events', authMiddleware, eventController.getMyEvents);
router.post('/:id/attend', authMiddleware, eventController.attendEvent);
router.delete('/:id/leave', authMiddleware, eventController.leaveEvent);

module.exports = router;