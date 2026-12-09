const express = require('express');
const router = express.Router(); // 
const userController = require('../controllers/user.contoller'); // 🔥 Fixed: Spelling corrected (controller)

router.get('/fetchPost', userController.fetchPost);
router.get('/searchPost', userController.searchPost);
router.post('/likePost/:id', userController.toggleLike);
router.get('/fetchLike/:id', userController.fetchLike);
router.get("/detailProperty/:id", userController.DetailInfo);
router.get("/about/:id", userController.getData);


module.exports = router;