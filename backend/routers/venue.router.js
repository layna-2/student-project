const express = require("express");
const router = express.Router();

const venuecontroller = require("../controllers/venue.controller");

router.get("/", venuecontroller.showall);

module.exports = router;
