const express = require("express");
const router = express.Router();

const ticketController = require("../controllers/ticketController");

router.get("/user/:userId", ticketController.getMyTickets);

module.exports = router;