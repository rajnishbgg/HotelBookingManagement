const Listing = require("./models/listing");
const Review = require("./models/Reviews");






const isLoggedIn = (req, res, next) => {
  console.log(req.path,"..",req.originalUrl);
    if (!req.isAuthenticated()) {
      req.session.redirectUrl=req.originalUrl;
   req.flash("error", "You must be logged in first!");
    res.redirect("/login");
}
    next();
};

module.exports = {isLoggedIn}

module.exports.saveRedirectUrl=(req,res,next)=>{
  if(req.session.redirectUrl){
    res.locals.redirectUrl=req.session.redirectUrl;
  }
  next();
};

//for permision like edit,delete,update...
module.exports.isOwner = async(req, res, next) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing.owner.equals(res.locals.currentUser._id)) {
    req.flash("error", "You do not have permission to do that!");
    return res.redirect(`/listings/${id}`);
  }
  next();
}
//authoe foe review..
module.exports.isReviewAuthor = async(req, res, next) => {
  const { id, reviewId } = req.params;
  const review = await Review.findById(reviewId);
  if (!review.author.equals(res.locals.currentUser._id)) {
    req.flash("error", "You do not have permission to do that!");
    return res.redirect(`/listings/${id}`);
  }
  next();
}
