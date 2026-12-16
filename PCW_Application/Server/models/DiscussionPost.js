const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user', // Changed from 'User'
    required: true
  },
  text: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const discussionPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company', // Check Company.js too—if it's lowercase, change this to 'company'
      default: null
    },
    category: {
      type: String,
      enum: ['Interview Experience', 'Preparation Tips', 'Selection Process', 'General'],
      default: 'Interview Experience'
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user', // Changed from 'User'
      required: true
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user' // Changed from 'User'
      }
    ],
    comments: [commentSchema]
  },
  { timestamps: true }
);
module.exports = mongoose.model('DiscussionPost', discussionPostSchema);