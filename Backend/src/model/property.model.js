const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    contact: {
      type: Number,
      required: true,
    },
    image: {
      type: [String],
      required: true,
    },
    width:{
      type:Number,
      required:true
    },
     length:{
      type:Number,
      required:true
    },
     longitude:{
      type:Number,
      required:true
    },
     latitude:{
      type:Number,
      required:true
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const propertyModel = mongoose.model("Property", propertySchema);

module.exports = propertyModel;