const express = require('express');
const router = express.Router();

const ticketController = require('../controllers/ticketController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/my-tickets', authMiddleware, ticketController.getMyTickets);

module.exports = router;