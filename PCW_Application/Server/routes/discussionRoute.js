const express = require('express');
const router = express.Router();
const {
  getAllPosts,
  createPost,
  addComment,
  toggleLike,
  deletePost
} = require('../controllers/discussionController');
const { protect } = require('../Middleware/authMiddleware');

// Open to all authenticated roles (Student, Committee, SuperAdmin)
router.get('/', protect, getAllPosts);
router.post('/', protect, createPost);
router.post('/:id/comments', protect, addComment);
router.put('/:id/like', protect, toggleLike);
router.delete('/:id', protect, deletePost);

module.exports = router;