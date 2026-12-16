import React, { useState, useEffect, useContext, useMemo } from 'react';
import api from '../../API/axios';
import { AuthContext } from '../../context/AuthContext';
import './DiscussionForum.css';

const CATEGORIES = [
  'all',
  'Interview Experience',
  'Selection Process',
  'Preparation Tips',
  'General'
];

const DEFAULT_AVATAR = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

const formatRelativeTime = (dateString) => {
  if (!dateString) return '';
  const diffSec = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return new Date(dateString).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const DiscussionForum = () => {
  const { user } = useContext(AuthContext);
  const currentUserId = user?._id || user?.id;

  const [posts, setPosts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters, Search & Sort
  const [selectedCompany, setSelectedCompany] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // UI State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [expandedPosts, setExpandedPosts] = useState({});
  const [expandedComments, setExpandedComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [toast, setToast] = useState(null);

  const [newPost, setNewPost] = useState({
    title: '',
    companyId: '',
    category: 'Interview Experience',
    content: ''
  });

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await api.get('/companies');
        setCompanies(res.data);
      } catch (err) {
        console.error('Failed to load companies', err);
      }
    };
    fetchCompanies();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/discussions', {
        params: {
          companyId: selectedCompany,
          category: selectedCategory
        }
      });
      setPosts(res.data);
    } catch (err) {
      showToast('Failed to load discussions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [selectedCompany, selectedCategory]);

  // Client-side search & sort
  const displayedPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let filtered = posts;

    if (q) {
      filtered = posts.filter((p) => {
        const haystack = [
          p.title,
          p.content,
          p.companyId?.companyName,
          p.authorId?.fullName,
          p.authorId?.email
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    return [...filtered].sort((a, b) => {
      if (sortBy === 'helpful') return (b.likes?.length || 0) - (a.likes?.length || 0);
      if (sortBy === 'discussed') return (b.comments?.length || 0) - (a.comments?.length || 0);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [posts, searchQuery, sortBy]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/discussions', newPost);
      setNewPost({ title: '', companyId: '', category: 'Interview Experience', content: '' });
      setIsModalOpen(false);
      showToast('Post published successfully!');
      fetchPosts();
    } catch (err) {
      showToast(err.response?.data?.error || err.response?.data?.message || 'Failed to publish post', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    try {
      const res = await api.post(`/discussions/${postId}/comments`, { text });
      setPosts((prev) => prev.map((p) => (p._id === postId ? res.data : p)));
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      showToast('Failed to post comment', 'error');
    }
  };

  const handleToggleLike = async (postId) => {
    try {
      const res = await api.put(`/discussions/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) => (p._id === postId ? { ...p, likes: res.data.likes } : p))
      );
    } catch (err) {
      showToast('Could not update like', 'error');
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await api.delete(`/discussions/${postId}`);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      showToast('Post deleted');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete post', 'error');
    }
  };

  return (
    <div className="forum-container">
      {toast && (
        <div className={`forum-toast ${toast.type === 'error' ? 'error' : ''}`}>
          {toast.text}
        </div>
      )}

      {/* Search, Filter & Action Toolbar */}
      <div className="forum-toolbar">
        <div className="forum-toolbar-top">
          <div className="forum-search-wrap">
            <span className="forum-search-icon">🔍</span>
            <input
              type="text"
              className="forum-search-input"
              placeholder="Search experiences, companies, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="forum-select"
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
          >
            <option value="all">🏢 All Companies</option>
            <option value="general">🌐 General / Tips</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>{c.companyName}</option>
            ))}
          </select>

          <select
            className="forum-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">🕒 Newest</option>
            <option value="helpful">👍 Most Helpful</option>
            <option value="discussed">💬 Most Discussed</option>
          </select>

          <button className="forum-create-btn" onClick={() => setIsModalOpen(true)}>
            <span>✍️</span> Write Post
          </button>
        </div>

        {/* Category Pill Tabs */}
        <div className="forum-pills">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`forum-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'all' ? 'All Topics' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading ? (
        [1, 2].map((n) => (
          <div key={n} className="forum-card">
            <div className="forum-skeleton-line" style={{ width: '35%' }} />
            <div className="forum-skeleton-line" style={{ width: '70%', height: '20px' }} />
            <div className="forum-skeleton-line" style={{ width: '100%' }} />
            <div className="forum-skeleton-line" style={{ width: '85%' }} />
          </div>
        ))
      ) : displayedPosts.length === 0 ? (
        <div className="forum-empty">
          <div style={{ fontSize: '36px', marginBottom: '10px' }}>💬</div>
          <h3 style={{ margin: '0 0 6px 0', color: '#0f172a' }}>No discussions found</h3>
          <p style={{ margin: '0 0 18px 0', fontSize: '14px' }}>
            Try adjusting your filters or be the first to share an interview experience.
          </p>
          <button className="forum-create-btn" onClick={() => setIsModalOpen(true)}>
            ✍️ Share Your Experience
          </button>
        </div>
      ) : (
        displayedPosts.map((post) => {
          const authorId = post.authorId?._id;
          const canDelete = currentUserId === authorId || user?.role === 'SuperAdmin';
          const isLiked = (post.likes || []).some((id) => id === currentUserId || id?._id === currentUserId);
          const isCommentsOpen = !!expandedComments[post._id];
          const isLongPost = (post.content || '').length > 320;
          const isExpanded = !!expandedPosts[post._id];

          const visibleContent =
            isLongPost && !isExpanded
              ? `${post.content.slice(0, 320)}...`
              : post.content;

          return (
            <article key={post._id} className="forum-card">
              {/* Header */}
              <div className="forum-card-header">
                <div className="forum-author">
                  <img
                    src={post.authorId?.profilePicUrl || DEFAULT_AVATAR}
                    alt="Author"
                    className="forum-avatar"
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="forum-author-name">
                        {post.authorId?.fullName || post.authorId?.email || 'Anonymous'}
                      </span>
                      {post.authorId?.role && (
                        <span className={`forum-role-badge ${post.authorId.role}`}>
                          {post.authorId.role}
                        </span>
                      )}
                    </div>
                    <div className="forum-time">{formatRelativeTime(post.createdAt)}</div>
                  </div>
                </div>

                <div className="forum-tags">
                  <span className="forum-tag company">
                    🏢 {post.companyId?.companyName || 'General'}
                  </span>
                  <span className="forum-tag">{post.category}</span>
                  {canDelete && (
                    <button
                      className="forum-delete-btn"
                      onClick={() => handleDeletePost(post._id)}
                      title="Delete Post"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>

              {/* Title & Body */}
              <h3 className="forum-title">{post.title}</h3>
              <p className="forum-content">{visibleContent}</p>

              {isLongPost && (
                <button
                  className="forum-read-more"
                  onClick={() =>
                    setExpandedPosts((prev) => ({ ...prev, [post._id]: !prev[post._id] }))
                  }
                >
                  {isExpanded ? 'Show less' : 'Read more'}
                </button>
              )}

              {/* Actions */}
              <div className="forum-actions">
                <button
                  className={`forum-action-btn ${isLiked ? 'liked' : ''}`}
                  onClick={() => handleToggleLike(post._id)}
                >
                  <span>{isLiked ? '👍' : '👍🏻'}</span>
                  <span>Helpful ({post.likes?.length || 0})</span>
                </button>

                <button
                  className="forum-action-btn"
                  onClick={() =>
                    setExpandedComments((prev) => ({ ...prev, [post._id]: !prev[post._id] }))
                  }
                >
                  <span>💬</span>
                  <span>
                    {post.comments?.length || 0}{' '}
                    {post.comments?.length === 1 ? 'Comment' : 'Comments'}
                  </span>
                </button>
              </div>

              {/* Comments */}
              {isCommentsOpen && (
                <div className="forum-comments">
                  {post.comments?.length === 0 ? (
                    <p style={{ fontSize: '13px', color: '#94a3b8', margin: '0 0 10px 0' }}>
                      No comments yet. Start the discussion!
                    </p>
                  ) : (
                    post.comments?.map((c) => (
                      <div key={c._id} className="forum-comment-item">
                        <img
                          src={c.authorId?.profilePicUrl || DEFAULT_AVATAR}
                          alt="Commenter"
                          className="forum-comment-avatar"
                        />
                        <div className="forum-comment-bubble">
                          <div className="forum-comment-meta">
                            <div>
                              <span className="forum-comment-author">
                                {c.authorId?.fullName || c.authorId?.email}
                              </span>{' '}
                              {c.authorId?.role && (
                                <span className={`forum-role-badge ${c.authorId.role}`}>
                                  {c.authorId.role}
                                </span>
                              )}
                            </div>
                            <span className="forum-time">{formatRelativeTime(c.createdAt)}</span>
                          </div>
                          <p className="forum-comment-text">{c.text}</p>
                        </div>
                      </div>
                    ))
                  )}

                  <form
                    className="forum-comment-form"
                    onSubmit={(e) => handleAddComment(e, post._id)}
                  >
                    <input
                      type="text"
                      className="forum-comment-input"
                      placeholder="Write a comment or ask a question... (Press Enter)"
                      value={commentInputs[post._id] || ''}
                      onChange={(e) =>
                        setCommentInputs((prev) => ({ ...prev, [post._id]: e.target.value }))
                      }
                    />
                    <button type="submit" className="forum-reply-btn">
                      Reply
                    </button>
                  </form>
                </div>
              )}
            </article>
          );
        })
      )}

      {/* Create Post Modal */}
      {isModalOpen && (
        <div
          className="forum-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div className="forum-modal">
            <div className="forum-modal-header">
              <h3 style={{ margin: 0, fontSize: '18px' }}>Share Interview Experience / Post Blog</h3>
              <button className="forum-modal-close" onClick={() => setIsModalOpen(false)}>
                ✖
              </button>
            </div>

            <form onSubmit={handleCreatePost}>
              <div className="forum-field">
                <label htmlFor="post-title">Post Title *</label>
                <input
                  id="post-title"
                  type="text"
                  required
                  placeholder="e.g., HireWorld SDE Intern Interview Process (3 Rounds)"
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                />
              </div>

              <div className="forum-field-grid">
                <div className="forum-field">
                  <label htmlFor="post-company">Company (Optional)</label>
                  <select
                    id="post-company"
                    value={newPost.companyId}
                    onChange={(e) => setNewPost({ ...newPost, companyId: e.target.value })}
                  >
                    <option value="">General / All Companies</option>
                    {companies.map((c) => (
                      <option key={c._id} value={c._id}>{c.companyName}</option>
                    ))}
                  </select>
                </div>

                <div className="forum-field">
                  <label htmlFor="post-category">Category</label>
                  <select
                    id="post-category"
                    value={newPost.category}
                    onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                  >
                    <option value="Interview Experience">Interview Experience</option>
                    <option value="Selection Process">Selection Process</option>
                    <option value="Preparation Tips">Preparation Tips</option>
                    <option value="General">General</option>
                  </select>
                </div>
              </div>

              <div className="forum-field">
                <label htmlFor="post-content">Experience / Blog Content *</label>
                <textarea
                  id="post-content"
                  rows="7"
                  required
                  placeholder="Share rounds, coding questions, HR questions, difficulty level, and tips for juniors..."
                  value={newPost.content}
                  onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="forum-create-btn"
                disabled={submitting}
                style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
              >
                {submitting ? 'Publishing...' : 'Publish Post'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscussionForum;