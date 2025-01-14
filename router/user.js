const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const {saveRedirectUrl} = require("../middleware.js");
const userController = require("../controllers/users.js");

//for register and rendering...
router.route("/users")
.get(userController.renderRegister)
.post(
  wrapAsync(userController.register)
);
//for login and rendering...
router.route("/login")
.get(userController.renderLogin)
.post(
  saveRedirectUrl,
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  userController.login);
//for logout...
router.get("/logout", userController.logout);

module.exports = router;
