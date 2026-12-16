const DiscussionPost = require('../models/DiscussionPost');
const User = require('../models/User');
const Company = require('../models/Company');

// GET all posts (supports ?companyId= and ?category= filters)
const getAllPosts = async (req, res) => {
  try {
    const { companyId, category } = req.query;
    const filter = {};

    if (companyId && companyId !== 'all') {
      filter.companyId = companyId === 'general' ? null : companyId;
    }
    if (category && category !== 'all') {
      filter.category = category;
    }

    const posts = await DiscussionPost.find(filter)
      .populate('authorId', 'fullName email role profilePicUrl')
      .populate('companyId', 'companyName')
      .populate('comments.authorId', 'fullName email role profilePicUrl')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST create a new blog / interview experience
const createPost = async (req, res) => {
  try {
    const { title, content, companyId, category } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const authorId = req.user?._id || req.user?.id;
    if (!authorId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const post = await DiscussionPost.create({
      title: title.trim(),
      content,
      companyId: companyId && companyId.trim() !== '' ? companyId : null,
      category: category || 'Interview Experience',
      authorId
    });

    const populatedPost = await DiscussionPost.findById(post._id)
      .populate('authorId', 'fullName email role profilePicUrl')
      .populate('companyId', 'companyName');

    res.status(201).json(populatedPost);
  } catch (error) {
    console.error('CREATE POST 500 ERROR:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST add a comment to a post
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment cannot be empty' });
    }

    const post = await DiscussionPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({
      authorId: req.user._id,
      text: text.trim()
    });

    await post.save();

    const updatedPost = await DiscussionPost.findById(post._id)
      .populate('authorId', 'fullName email role profilePicUrl')
      .populate('companyId', 'companyName')
      .populate('comments.authorId', 'fullName email role profilePicUrl');

    res.status(201).json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// PUT toggle like on a post
const toggleLike = async (req, res) => {
  try {
    const post = await DiscussionPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const userId = req.user._id.toString();
    const alreadyLiked = post.likes.some((id) => id.toString() === userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== userId);
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({ likes: post.likes });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE post (Author or SuperAdmin only)
const deletePost = async (req, res) => {
  try {
    const post = await DiscussionPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const isAuthor = post.authorId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'SuperAdmin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await post.deleteOne();
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllPosts,
  createPost,
  addComment,
  toggleLike,
  deletePost
};