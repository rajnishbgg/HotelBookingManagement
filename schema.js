const Joi = require('joi');

const listingSchema = Joi.object({
  title: Joi.string()
  .alphanum()
  .min(3)
  .required(),
  description: Joi.string().required(),
  price: Joi.number().required(),
  location: Joi.string().required(),
  image: Joi.string()
  .uri({ scheme: ['http', 'https'] }) // Ensures the URL starts with http or https
  .allow('') // Allows an empty string (optional field)
  .default('https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fGhvdGVsc3xlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60')
  .optional() // Makes the field optional during updates
,
  country: Joi.string().required(),
  // Add other fields as necessary
});
module.exports=listingSchema;

newReviewSchema = Joi.object({
  review: Joi.object({
    comment: Joi.string().required(),
    rating: Joi.number().min(1).max(5).required(),
  }).required()
  });
  module.exports=newReviewSchema;

