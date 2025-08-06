import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../client'
import './PostDetail.css'

const PostDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [commenting, setCommenting] = useState(false)

  // Fetch post and comments
  const fetchPostData = async () => {
    setLoading(true)
    try {
      // Fetch post
      const { data: postData, error: postError } = await supabase
        .from('Posts')
        .select('*')
        .eq('id', id)
        .single()

      if (postError) {
        console.error('Error fetching post:', postError)
        navigate('/')
        return
      }

      setPost(postData)
      // Parse comments from JSON string or initialize as empty array
      const commentsArray = postData.comments ? JSON.parse(postData.comments) : []
      setComments(commentsArray)
    } catch (err) {
      console.error('Unexpected error:', err)
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) {
      fetchPostData()
    }
  }, [id])

  // Handle upvote
  const handleUpvote = async () => {
    if (!post) return

    try {
      const newUpvotes = (post.upvotes || 0) + 1
      const { error } = await supabase
        .from('Posts')
        .update({ upvotes: newUpvotes })
        .eq('id', id)

      if (error) {
        console.error('Error updating upvotes:', error)
      } else {
        setPost(prev => ({
          ...prev,
          upvotes: newUpvotes
        }))
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    }
  }

  // Handle comment submission
  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    
    if (!newComment.trim()) return

    setCommenting(true)

    try {
      // Create new comment object
      const newCommentObj = {
        id: Date.now(), // Simple ID using timestamp
        author: 'Anonymous', // You can make this dynamic
        content: newComment.trim(),
        created_at: new Date().toISOString()
      }

      // Add to existing comments array
      const updatedComments = [...comments, newCommentObj]
      
      // Update the post with new comments
      const { error } = await supabase
        .from('Posts')
        .update({ comments: JSON.stringify(updatedComments) })
        .eq('id', id)

      if (error) {
        console.error('Error creating comment:', error)
        alert('Error posting comment: ' + error.message)
      } else {
        setComments(updatedComments)
        setNewComment('')
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert('An unexpected error occurred')
    } finally {
      setCommenting(false)
    }
  }

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading post...</p>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="error-state">
        <h2>Post not found</h2>
        <p>The post you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn-primary">← Back to Home</Link>
      </div>
    )
  }

  return (
    <div className="post-detail">
      {/* Navigation */}
      <div className="nav-breadcrumb">
        <Link to="/" className="breadcrumb-link">← Back to Feed</Link>
        <Link to={`/post/${id}/edit`} className="edit-link">✏️ Edit Post</Link>
      </div>

      {/* Main Post */}
      <article className="post-article">
        <header className="post-header">
          <h1 className="post-title">{post.title}</h1>
          <div className="post-meta">
            <span className="post-date">📅 {formatDate(post.created_at)}</span>
            <div className="post-actions">
              <button 
                className="upvote-btn"
                onClick={handleUpvote}
              >
                👍 {post.upvotes || 0}
              </button>
            </div>
          </div>
        </header>

        {post.image_url && (
          <div className="post-image">
            <img src={post.image_url} alt={post.title} />
          </div>
        )}

        {post.content && (
          <div className="post-content">
            <p>{post.content}</p>
          </div>
        )}
      </article>

      {/* Comments Section */}
      <section className="comments-section">
        <h2 className="comments-title">
          💬 Comments ({comments.length})
        </h2>

        {/* Add Comment Form */}
        <form onSubmit={handleCommentSubmit} className="comment-form">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your thoughts on this post..."
            rows={4}
            maxLength={500}
            disabled={commenting}
          />
          <div className="comment-form-footer">
            <small className="char-count">{newComment.length}/500</small>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={commenting || !newComment.trim()}
            >
              {commenting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>

        {/* Comments List */}
        <div className="comments-list">
          {comments.length === 0 ? (
            <div className="empty-comments">
              <p>No comments yet. Be the first to share your thoughts! 💭</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="comment">
                <div className="comment-content">
                  <p>{comment.content}</p>
                </div>
                <div className="comment-meta">
                  <span className="comment-date">
                    {formatDate(comment.created_at)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}

export default PostDetail
