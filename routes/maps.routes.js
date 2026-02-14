const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const mapController = require("../controllers/map.controller");
const { query } = require("express-validator");

//========== get cordinates user Testing Purpose only===

router
  .route("/get-coordinates")
  .get(authMiddleware.authUser, mapController.getCoordinates);
//==================== get Distance and Time ==========

router
  .route("/get-distance-time")
  .get(authMiddleware.authUser, mapController.getDistanceTime);

router
  .route("/get-suggestions")
  .get(authMiddleware.authUser, mapController.getAutoCompleteSuggestions);

module.exports = router;
