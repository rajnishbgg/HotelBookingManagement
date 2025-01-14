const { query } = require("express");
const Listing = require("../models/listing.js");
// const mdxGeocoding=require('@mapbox/mapbox-sdk/services/geocoding');
// const mapToken=process.env.MAP_TOKEN;
// const geocoder=mdxGeocoding({accessToken:mapToken});

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listing.ejs", { allListings });
};

module.exports.show = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Cannot find listing!");
    return res.redirect("/listings");
  }
  res.render("listing/show.ejs", { listing });
};

module.exports.createpost = async (req, res, next) => {
  // this is for geocoding
  // let response = await geocoder.forwardGeocode({
  //   query: req.body.listing.location,
  //   limit:1
  // })
  // .send();
  // console.log(response.body.features[0].geometry);
  // res.send("done")

  let url = req.file.path;
  let filename = req.file.filename;
  let newlisting = new Listing(req.body.listing);
  newlisting.owner = req.user._id;
  newlisting.image = { url, filename };
  await newlisting.save();
  req.flash("success", "Successfully made a new listing!");
  res.redirect(`/listings`);
};

module.exports.edit = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Cannot find listing!");
    return res.redirect("/listings");
  }

  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace(
    "/upload/",
    "/upload/,c_auto,g_auto,w_300/"
  );
  res.render("listing/Edit.ejs", { listing, originalImageUrl });
};

module.exports.update = async (req, res) => {
  let { id } = req.params;
  let updatedlisting = req.body.listing;
  let listing = await Listing.findByIdAndUpdate(id, updatedlisting);
  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
  }
  await listing.save();
  req.flash("success", "Successfully updated listing!");
  res.redirect(`/listings`);
};

module.exports.delete = async (req, res) => {
  let { id } = req.params;
  const deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success", "Successfully deleted listing!");
  res.redirect(`/listings`);
};
