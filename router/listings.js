const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const listingSchema = require("../schema.js");
const {isLoggedIn, isOwner}= require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer  = require('multer')
const {storage} = require('../cloudConfig.js')
const upload = multer({ storage: storage });



const validateListing = (req, res, next) => {
  const { error, message } = listingSchema.validate(req.body);
  if ((error, message)) {
    const errMsg = error.details.map((el) => el.message).join(", ");
    throw new ExpressError(message, 400);
  } else {
    next();
  }
};


//index route and create for post routes...
router.route("/")
.get(
  wrapAsync(listingController.index
))
.post(
  isLoggedIn,
  upload.single('listing[image]'),
  validateListing,
  wrapAsync(listingController.createpost
)
);

//new routes...
router.get("/new",
  isLoggedIn, 
  (req, res) => {
  console.log(req.user);
  res.render("listing/new.ejs");
});
//show, edit, update, delete routes...
router.route("/:id")
.get(
  wrapAsync(listingController.show)
)
.put(
  isLoggedIn,
  isOwner,
  upload.single('listing[image]'),
  validateListing,
  wrapAsync(listingController.update)
)
.delete(
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.delete)
);

//edit routes...
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.edit)
);



module.exports = router;
