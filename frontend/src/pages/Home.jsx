import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import Masonry from 'react-masonry-css'
import PostCard from '../components/post/PostCard'
import { getPosts } from '../api'
import './Home.css'

const BREAKPOINTS = {
  default: 5,
  1400: 4,
  1100: 3,
  768: 2,
  500: 2,
}

export default function Home() {
  const [searchParams] = useSearchParams()
  const [posts, setPosts] = useState([])
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)
  const [initialLoad, setInitialLoad] = useState(true)
  const loaderRef = useRef(null)
  const LIMIT = 20

  const category = searchParams.get('category')
  const search = searchParams.get('search')

  const fetchPosts = useCallback(async (reset = false) => {
    if (loading) return
    setLoading(true)
    try {
      const skip = reset ? 0 : page * LIMIT
      const res = await getPosts({ skip, limit: LIMIT, category, search })
      const newPosts = res.data
      if (reset) {
        setPosts(newPosts)
        setPage(1)
      } else {
        setPosts(prev => [...prev, ...newPosts])
        setPage(prev => prev + 1)
      }
      setHasMore(newPosts.length === LIMIT)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
      setInitialLoad(false)
    }
  }, [page, category, search, loading])

  // Reset on filter change
  useEffect(() => {
    setPage(0)
    setPosts([])
    setHasMore(true)
    setInitialLoad(true)
    fetchPosts(true)
  }, [category, search])

  // Infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => { if (entries[0].isIntersecting && hasMore && !loading) fetchPosts() },
      { threshold: 0.1 }
    )
    if (loaderRef.current) observer.observe(loaderRef.current)
    return () => observer.disconnect()
  }, [hasMore, loading, fetchPosts])

  const handleDelete = (id) => setPosts(prev => prev.filter(p => p.id !== id))

  if (initialLoad) return <SkeletonGrid />

  return (
    <main className="home">
      {(search || category) && (
        <div className="feed-header">
          <h2 className="feed-title">
            {search ? <>Results for <em>"{search}"</em></> : category}
          </h2>
          <span className="feed-count">{posts.length} pins</span>
        </div>
      )}

      {posts.length === 0 && !loading ? (
        <div className="empty-state">
          <span className="empty-icon">✦</span>
          <h3>No pins found</h3>
          <p>Try a different search or category</p>
        </div>
      ) : (
        <Masonry
          breakpointCols={BREAKPOINTS}
          className="masonry-grid"
          columnClassName="masonry-grid-col"
        >
          {posts.map(post => (
            <PostCard key={post.id} post={post} onDelete={handleDelete} />
          ))}
        </Masonry>
      )}

      <div ref={loaderRef} className="loader-sentinel">
        {loading && !initialLoad && (
          <div className="loading-dots">
            <span /><span /><span />
          </div>
        )}
        {!hasMore && posts.length > 0 && (
          <p className="end-msg">✦ You've seen everything ✦</p>
        )}
      </div>
    </main>
  )
}

function SkeletonGrid() {
  const heights = [280, 340, 220, 300, 260, 380, 240, 310, 270, 350]
  return (
    <main className="home">
      <Masonry breakpointCols={BREAKPOINTS} className="masonry-grid" columnClassName="masonry-grid-col">
        {heights.map((h, i) => (
          <div key={i} className="skeleton" style={{ height: h, marginBottom: 16 }} />
        ))}
      </Masonry>
    </main>
  )
}
