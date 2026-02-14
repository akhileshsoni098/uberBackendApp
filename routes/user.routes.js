const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth.middleware");

// ============================= Resister User ============

router.route("/register").post(userController.registerUser);

//============================= LogIn User ================

router.route("/login").post(userController.loginUser);

//============================== Get Profile ==============

router
  .route("/profile")
  .get(authMiddleware.authUser, userController.getUserProfile);

//============================= Logout User ===============

router.route("/logout").get(authMiddleware.authUser, userController.logoutUser);

module.exports = router;
