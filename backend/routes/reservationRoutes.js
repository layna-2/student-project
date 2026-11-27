const express = require("express");
const router = express.Router();

const reservationController = require("../controllers/reservationController");

router.post("/", reservationController.createReservation);

module.exports = router;
router.put("/:id/cancel", reservationController.cancelReservation);
router.get("/", reservationController.getReservations);
router.get("/:id", reservationController.getReservationById);
router.put("/:id", reservationController.updateReservation);