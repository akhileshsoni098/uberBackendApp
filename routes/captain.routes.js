const captainController = require("../controllers/captain.controller");
const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const authMiddleware = require("../middlewares/auth.middleware");

router.route("/register").post(captainController.registerCaptain);

router.route("/login").post(captainController.loginCaptain);

router
  .route("/profile")
  .get(authMiddleware.authCaptain, captainController.getCaptainProfile);

router
  .route("/logout")
  .get(authMiddleware.authCaptain, captainController.logoutCaptain);

module.exports = router;
