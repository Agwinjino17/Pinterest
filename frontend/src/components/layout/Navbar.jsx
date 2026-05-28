import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Search, Plus, LogOut, User, Bookmark, X } from 'lucide-react'
import './Navbar.css'

const CATEGORIES = ['Architecture', 'Art', 'Fashion', 'Food', 'Nature', 'Photography', 'Travel', 'Design']

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/?search=${encodeURIComponent(search.trim())}`)
  }

  const handleLogout = () => {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">✦</span>
          <span className="logo-text">PinVault</span>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="navbar-search">
          <Search size={16} className="search-icon" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search ideas, aesthetics..."
          />
          {search && (
            <button type="button" className="search-clear" onClick={() => setSearch('')}>
              <X size={14} />
            </button>
          )}
        </form>

        {/* Actions */}
        <div className="navbar-actions">
          {user ? (
            <>
              <Link to="/create" className="btn-create">
                <Plus size={16} />
                <span>Create</span>
              </Link>
              <div className="user-menu-wrapper">
                <button className="avatar-btn" onClick={() => setMenuOpen(!menuOpen)}>
                  {user.avatar_url
                    ? <img src={user.avatar_url} alt={user.username} className="avatar" />
                    : <div className="avatar-fallback">{user.username[0].toUpperCase()}</div>
                  }
                </button>
                {menuOpen && (
                  <div className="dropdown-menu">
                    <Link to={`/profile/${user.username}`} className="dropdown-item" onClick={() => setMenuOpen(false)}>
                      <User size={15} /> Profile
                    </Link>
                    <Link to={`/profile/${user.username}?tab=saved`} className="dropdown-item" onClick={() => setMenuOpen(false)}>
                      <Bookmark size={15} /> Saved
                    </Link>
                    <hr className="dropdown-divider" />
                    <button className="dropdown-item logout" onClick={handleLogout}>
                      <LogOut size={15} /> Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/register" className="btn-primary">Join free</Link>
            </>
          )}
        </div>
      </div>

      {/* Category bar */}
      {location.pathname === '/' && (
        <div className="category-bar">
          <div className="categories">
            <Link to="/" className="cat-pill active">All</Link>
            {CATEGORIES.map(cat => (
              <Link key={cat} to={`/?category=${cat}`} className="cat-pill">{cat}</Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  )
}
