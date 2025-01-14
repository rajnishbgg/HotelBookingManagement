const express=require('express');
const router=express.Router({mergeParams:true});
mongoose=require('mongoose');
const wrapAsync=require('../utils/wrapAsync.js');
const ExpressError=require('../utils/ExpressError.js');
const reviewSchema=require('../schema.js');
const {isLoggedIn,isReviewAuthor}=require('../middleware.js');
const reviewController=require('../controllers/reviews.js');


const validateReview = (req, res, next) => {
    const { error, message } = reviewSchema.validate(req.body);
    if ((error, message)) {
      const errMsg = error.details.map((el) => el.message).join(", ");
      throw new ExpressError(message, 400);
    } else {
      next();
    }
  };

//create routes...
router.post('/',isLoggedIn,validateReview,wrapAsync(reviewController.createReview));

//delete routes...
router.delete('/:reviewId'
,isLoggedIn,isReviewAuthor ,
wrapAsync(reviewController.deleteReview));    


module.exports=router;