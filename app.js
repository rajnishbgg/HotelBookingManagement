if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const passport=require("passport");
const LocalStrategy=require("passport-local");
const session = require("express-session");
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");

const User=require("./models/user.js");
const listingRouter=require("./router/listings.js");
const reviewRouter=require("./router/review.js");
const userRouter=require("./router/user.js");
const ExpressError = require("./utils/ExpressError");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

const dbUrl=process.env.ATLASDB_URL;
main()
  .then(() => console.log("Database connected"))
  .catch((err) => console.log(err));
async function main() {
  await mongoose.connect(dbUrl);
}

const store =MongoStore.create({
  mongoUrl:dbUrl,
  crypto:{
    secret:process.env.SECRET,
  },
  touchAfter:24*60*60
});

store.on('error',(err)=>{
  console.log("mongo session store error",err);
})
//session middleware..
const sessionOptions = {
  store,
  secret:process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: true,
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
    maxAge: 1000 * 60 * 60 * 24 * 7,
  }
}
//for root  Routes create...
app.get("/", (req, res) => {
 res.redirect("/listings");
});
//for use of session..
app.use(session(sessionOptions));
app.use(flash());
//for use of passport..
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
//flash middleware..
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currentUser = req.user;
  next();
})


// for listing routes...
app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);
  

//error handling routes AND middleware...
app.all("*", (req, res, next) => {
  next(new ExpressError("Page not found", 404));
});

app.use((err, req, res, next) => {
  const { statusCode = 500 } = err;
  if (!err.message) err.message = "Something went wrong";
  res.status(statusCode).render("error.ejs", { err });
});

app.listen(8000, () => {
  console.log("server is listening on port:http://localhost:8000");
});
