const express = require("express");
const multer = require("multer");

const propertyController = require("../controllers/property.controller");


const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post(
  "/property",
  upload.array("image", 5), // Maximum 5 images allowed
  propertyController.createProperty
);
router.delete(
  "/delete/:id",

  propertyController.deleteProperty
);

router.patch('/update/:id',propertyController.updateProperty)
router.get('/fetch',propertyController.posts)
router.get('/like/:id',propertyController.getLikeCount)
router.post('/view/:id',propertyController.getViewCount)
router.get('/view-data/:id',propertyController.getPropertyViewsWithUsers)


module.exports = router;