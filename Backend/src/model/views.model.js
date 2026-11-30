const mongoose = require('mongoose');

const viewSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { 
    timestamps: true 
  }
);

// Compound Index: Ek user ek property ke liye ek hi view record bana sakta hai
viewSchema.index({ property: 1, user: 1 }, { unique: true });

// Model ka naam PascalCase mein 'View' rakha hai
const View = mongoose.model("View", viewSchema);

module.exports = View;