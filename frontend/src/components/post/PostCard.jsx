import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, Bookmark, Trash2 } from 'lucide-react'
import { toggleLike, toggleSave, deletePost } from '../../api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import './PostCard.css'

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [liked, setLiked] = useState(post.is_liked)
  const [saved, setSaved] = useState(post.is_saved)
  const [likes, setLikes] = useState(post.likes_count)
  const [loading, setLoading] = useState(false)

  const handleLike = async (e) => {
    e.stopPropagation()
    e.preventDefault()
    if (!user) return navigate('/login')
    try {
      const res = await toggleLike(post.id)
      setLiked(res.data.liked)
      setLikes(prev => res.data.liked ? prev + 1 : prev - 1)
    } catch {}
  }

  const handleSave = async (e) => {
    e.stopPropagation()
    e.preventDefault()
    if (!user) return navigate('/login')
    try {
      const res = await toggleSave(post.id)
      setSaved(res.data.saved)
      toast.success(res.data.saved ? 'Saved to vault ✦' : 'Removed from vault')
    } catch {}
  }

  const handleDelete = async (e) => {
    e.stopPropagation()
    e.preventDefault()
    if (!window.confirm('Delete this post?')) return
    try {
      await deletePost(post.id)
      toast.success('Post deleted')
      onDelete?.(post.id)
    } catch {}
  }

  return (
    <Link to={`/post/${post.id}`} className="post-card">
      <div className="post-image-wrapper">
        <img src={post.image_url} alt={post.title} className="post-image" loading="lazy" />
        <div className="post-overlay">
          <div className="overlay-actions">
            <button
              className={`action-btn save-btn ${saved ? 'active' : ''}`}
              onClick={handleSave}
              title="Save"
            >
              <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
            </button>
            <button
              className={`action-btn like-btn ${liked ? 'active' : ''}`}
              onClick={handleLike}
            >
              <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
              {likes > 0 && <span>{likes}</span>}
            </button>
            {user?.id === post.owner_id && (
              <button className="action-btn delete-btn" onClick={handleDelete}>
                <Trash2 size={14} />
              </button>
            )}
          </div>
          {post.category && <span className="category-badge">{post.category}</span>}
        </div>
      </div>

      <div className="post-info">
        <h3 className="post-title">{post.title}</h3>
        <Link
          to={`/profile/${post.owner?.username}`}
          className="post-author"
          onClick={e => e.stopPropagation()}
        >
          <div className="author-avatar">
            {post.owner?.avatar_url
              ? <img src={post.owner.avatar_url} alt="" />
              : <span>{post.owner?.username?.[0]?.toUpperCase()}</span>
            }
          </div>
          <span>{post.owner?.username}</span>
        </Link>
      </div>
    </Link>
  )
}
