const express = require("express");
const router = express.Router();
const { body, query } = require("express-validator");
const rideController = require("../controllers/ride.controller");
const authMiddleware = require("../middlewares/auth.middleware");

//====================  Create Ride User  =================

router
  .route("/create")
  .post(authMiddleware.authUser, rideController.createRide);

//===================   Get Fare User  ====================

router.route("/get-fare").get(authMiddleware.authUser, rideController.getFare);

//================= Confirm Ride Captain ==================

router
  .route("/confirm")
  .post(authMiddleware.authCaptain, rideController.confirmRide);

//=================== Start Ride Captain ================

router
  .route("/start-ride")
  .get(authMiddleware.authCaptain, rideController.startRide);

//=================== End Ride Captain =================

router
  .route("/end-ride")
  .post(authMiddleware.authCaptain, rideController.endRide);

module.exports = router;
