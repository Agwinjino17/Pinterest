import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getPost, getComments, addComment, toggleLike, toggleSave, deleteComment } from '../api'
import { useAuth } from '../context/AuthContext'
import { Heart, Bookmark, Send, Trash2, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import './PostDetail.css'

export default function PostDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [commentText, setCommentText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [likes, setLikes] = useState(0)

  useEffect(() => {
    Promise.all([getPost(id), getComments(id)])
      .then(([postRes, commentsRes]) => {
        setPost(postRes.data)
        setLiked(postRes.data.is_liked)
        setSaved(postRes.data.is_saved)
        setLikes(postRes.data.likes_count)
        setComments(commentsRes.data)
      })
      .catch(() => toast.error('Post not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleLike = async () => {
    if (!user) return navigate('/login')
    const res = await toggleLike(id)
    setLiked(res.data.liked)
    setLikes(prev => res.data.liked ? prev + 1 : prev - 1)
  }

  const handleSave = async () => {
    if (!user) return navigate('/login')
    const res = await toggleSave(id)
    setSaved(res.data.saved)
    toast.success(res.data.saved ? 'Saved to vault ✦' : 'Removed from vault')
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return
    if (!user) return navigate('/login')
    setSubmitting(true)
    try {
      const res = await addComment({ content: commentText, post_id: parseInt(id) })
      setComments(prev => [res.data, ...prev])
      setCommentText('')
    } catch {
      toast.error('Failed to post comment')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(commentId)
      setComments(prev => prev.filter(c => c.id !== commentId))
    } catch {}
  }

  if (loading) return (
    <div className="detail-loading">
      <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3, color: 'var(--accent-gold)' }} />
    </div>
  )

  if (!post) return <div className="detail-loading"><p>Post not found</p></div>

  return (
    <div className="detail-page">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> Back
      </button>

      <div className="detail-container">
        {/* Image */}
        <div className="detail-image-wrap">
          <img src={post.image_url} alt={post.title} className="detail-image" />
        </div>

        {/* Content */}
        <div className="detail-content">
          {post.category && <span className="detail-category">{post.category}</span>}
          <h1 className="detail-title">{post.title}</h1>
          {post.description && <p className="detail-description">{post.description}</p>}

          {/* Author */}
          <Link to={`/profile/${post.owner?.username}`} className="detail-author">
            <div className="detail-avatar">
              {post.owner?.avatar_url
                ? <img src={post.owner.avatar_url} alt="" />
                : <span>{post.owner?.username?.[0]?.toUpperCase()}</span>
              }
            </div>
            <div>
              <p className="author-name">{post.owner?.full_name || post.owner?.username}</p>
              <p className="author-username">@{post.owner?.username}</p>
            </div>
          </Link>

          {/* Actions */}
          <div className="detail-actions">
            <button className={`action-large like ${liked ? 'active' : ''}`} onClick={handleLike}>
              <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
              <span>{likes}</span>
            </button>
            <button className={`action-large save ${saved ? 'active' : ''}`} onClick={handleSave}>
              <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>
          </div>

          {/* Comments */}
          <div className="comments-section">
            <h3 className="comments-title">Comments <span>{comments.length}</span></h3>

            {user && (
              <form onSubmit={handleComment} className="comment-form">
                <div className="comment-avatar">
                  {user.avatar_url
                    ? <img src={user.avatar_url} alt="" />
                    : <span>{user.username[0].toUpperCase()}</span>
                  }
                </div>
                <input
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  className="comment-input"
                />
                <button type="submit" className="comment-submit" disabled={submitting || !commentText.trim()}>
                  {submitting ? <div className="spinner" style={{ width: 14, height: 14 }} /> : <Send size={14} />}
                </button>
              </form>
            )}

            <div className="comments-list">
              {comments.map(comment => (
                <div key={comment.id} className="comment-item">
                  <div className="comment-avatar small">
                    {comment.user?.avatar_url
                      ? <img src={comment.user.avatar_url} alt="" />
                      : <span>{comment.user?.username?.[0]?.toUpperCase()}</span>
                    }
                  </div>
                  <div className="comment-body">
                    <Link to={`/profile/${comment.user?.username}`} className="commenter-name">
                      {comment.user?.username}
                    </Link>
                    <p className="comment-text">{comment.content}</p>
                    <span className="comment-time">
                      {new Date(comment.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {user?.id === comment.user_id && (
                    <button className="delete-comment" onClick={() => handleDeleteComment(comment.id)}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))}
              {comments.length === 0 && (
                <p className="no-comments">Be the first to comment ✦</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
