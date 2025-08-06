import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../client'
import './HomePage.css'

const HomePage = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('created_at') // 'created_at' or 'upvotes'
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredPosts, setFilteredPosts] = useState([])

  // Fetch posts from database
  const fetchPosts = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('Posts')
        .select('*')

      if (error) {
        console.error('Error fetching posts:', error)
      } else {
        // Sort the posts based on the selected criteria
        const sortedPosts = (data || []).sort((a, b) => {
          if (sortBy === 'upvotes') {
            const aUpvotes = a.upvotes || 0
            const bUpvotes = b.upvotes || 0
            return bUpvotes - aUpvotes // Descending order (highest first)
          } else {
            // Sort by created_at (newest first)
            return new Date(b.created_at) - new Date(a.created_at)
          }
        })
        setPosts(sortedPosts)
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Filter posts based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredPosts(posts)
    } else {
      const filtered = posts.filter(post =>
        post.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredPosts(filtered)
    }
  }, [posts, searchTerm])

  // Fetch posts when component mounts or sort changes
  useEffect(() => {
    fetchPosts()
  }, [sortBy])

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()
    const isYesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toDateString() === date.toDateString()
    
    const timeString = date.toLocaleTimeString([], { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    })
    
    if (isToday) return timeString
    if (isYesterday) return `Yesterday ${timeString}`
    
    return `${date.toLocaleDateString()} ${timeString}`
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading posts...</p>
      </div>
    )
  }

  return (
    <div className="home-page">
      <div className="page-header">
        <h2>🌟 Community Feed</h2>
        <p>Discover amazing posts from the tech community</p>
      </div>

      {/* Search and Sort Controls */}
      <div className="controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search posts by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="sort-controls">
          <label>Sort by:</label>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="created_at">📅 Latest First</option>
            <option value="upvotes">👍 Most Upvoted</option>
          </select>
        </div>
      </div>

      {/* Posts Grid */}
      {filteredPosts.length === 0 ? (
        <div className="empty-state">
          {searchTerm ? (
            <>
              <h3>No posts found for "{searchTerm}"</h3>
              <p>Try a different search term</p>
            </>
          ) : (
            <>
              <h3>No posts yet! 🚀</h3>
              <p>Be the first to share something amazing with the community</p>
              <Link to="/create" className="cta-button">
                ✏️ Create First Post
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="posts-grid">
          {filteredPosts.map((post) => (
            <Link 
              key={post.id} 
              to={`/post/${post.id}`} 
              className="post-card"
            >
              <div className="post-header">
                <h3 className="post-title">{post.title}</h3>
                <span className="post-date">{formatDate(post.created_at)}</span>
              </div>
              
              {post.image_url && (
                <div className="post-image">
                  <img src={post.image_url} alt={post.title} />
                </div>
              )}
              
              <div className="post-stats">
                <span className="upvotes">👍 {post.upvotes || 0}</span>
                <span className="comments">💬 Comments</span>
              </div>
              
              <div className="post-preview">
                {post.content && (
                  <p>{post.content.length > 100 ? 
                    `${post.content.substring(0, 100)}...` : 
                    post.content}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default HomePage
