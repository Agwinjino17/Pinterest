import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import Masonry from 'react-masonry-css'
import { getUserProfile, getUserPosts, getSavedPosts } from '../api'
import { useAuth } from '../context/AuthContext'
import PostCard from '../components/post/PostCard'
import { Grid, Bookmark, Calendar } from 'lucide-react'
import './Profile.css'

const BREAKPOINTS = { default: 4, 1100: 3, 768: 2, 500: 2 }

export default function Profile() {
  const { username } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { user: currentUser } = useAuth()
  const activeTab = searchParams.get('tab') || 'posts'

  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [savedPosts, setSavedPosts] = useState([])
  const [loading, setLoading] = useState(true)

  const isOwn = currentUser?.username === username

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getUserProfile(username),
      getUserPosts(username),
      isOwn ? getSavedPosts(username) : Promise.resolve({ data: [] })
    ])
      .then(([profileRes, postsRes, savedRes]) => {
        setProfile(profileRes.data)
        setPosts(postsRes.data)
        setSavedPosts(savedRes.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [username, isOwn])

  const handleDelete = (id) => setPosts(prev => prev.filter(p => p.id !== id))

  const displayPosts = activeTab === 'saved' ? savedPosts : posts

  if (loading) return (
    <div className="profile-loading">
      <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3, color: 'var(--accent-gold)' }} />
    </div>
  )

  if (!profile) return <div className="profile-loading"><p>User not found</p></div>

  return (
    <div className="profile-page">
      {/* Hero */}
      <div className="profile-hero">
        <div className="profile-avatar-lg">
          {profile.avatar_url
            ? <img src={profile.avatar_url} alt={profile.username} />
            : <span>{profile.username[0].toUpperCase()}</span>
          }
        </div>
        <h1 className="profile-name">{profile.full_name || profile.username}</h1>
        <p className="profile-handle">@{profile.username}</p>
        {profile.bio && <p className="profile-bio">{profile.bio}</p>}
        <div className="profile-meta">
          <span><strong>{posts.length}</strong> pins</span>
          {isOwn && <span><strong>{savedPosts.length}</strong> saved</span>}
          <span className="profile-joined">
            <Calendar size={13} />
            Joined {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button
          className={`tab-btn ${activeTab === 'posts' ? 'active' : ''}`}
          onClick={() => setSearchParams({})}
        >
          <Grid size={15} /> Created
        </button>
        {isOwn && (
          <button
            className={`tab-btn ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => setSearchParams({ tab: 'saved' })}
          >
            <Bookmark size={15} /> Saved
          </button>
        )}
      </div>

      {/* Grid */}
      <div className="profile-grid">
        {displayPosts.length === 0 ? (
          <div className="profile-empty">
            <span>✦</span>
            <p>{activeTab === 'saved' ? 'No saved pins yet' : 'No pins created yet'}</p>
          </div>
        ) : (
          <Masonry breakpointCols={BREAKPOINTS} className="masonry-grid" columnClassName="masonry-grid-col">
            {displayPosts.map(post => (
              <PostCard key={post.id} post={post} onDelete={handleDelete} />
            ))}
          </Masonry>
        )}
      </div>
    </div>
  )
}
