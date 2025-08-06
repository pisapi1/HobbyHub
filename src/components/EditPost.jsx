import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../client'
import './EditPost.css'

const EditPost = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image_url: ''
  })
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [errors, setErrors] = useState({})

  // Fetch post data
  const fetchPost = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('Posts')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.error('Error fetching post:', error)
        navigate('/')
        return
      }

      setFormData({
        title: data.title || '',
        content: data.content || '',
        image_url: data.image_url || ''
      })
    } catch (err) {
      console.error('Unexpected error:', err)
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) {
      fetchPost()
    }
  }, [id])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    } else if (formData.title.length < 5) {
      newErrors.title = 'Title must be at least 5 characters long'
    }
    
    if (formData.image_url && !isValidUrl(formData.image_url)) {
      newErrors.image_url = 'Please enter a valid URL'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const isValidUrl = (string) => {
    try {
      new URL(string)
      return true
    } catch (_) {
      return false
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setUpdating(true)

    try {
      const { error } = await supabase
        .from('Posts')
        .update({
          title: formData.title.trim(),
          content: formData.content.trim(),
          image_url: formData.image_url.trim() || null
        })
        .eq('id', id)

      if (error) {
        console.error('Error updating post:', error)
        alert('Error updating post: ' + error.message)
      } else {
        navigate(`/post/${id}`)
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert('An unexpected error occurred')
    } finally {
      setUpdating(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)

    try {
      // First delete comments associated with the post
      const { error: commentsError } = await supabase
        .from('comments')
        .delete()
        .eq('post_id', id)

      if (commentsError) {
        console.error('Error deleting comments:', commentsError)
      }

      // Then delete the post
      const { error: postError } = await supabase
        .from('Posts')
        .delete()
        .eq('id', id)

      if (postError) {
        console.error('Error deleting post:', postError)
        alert('Error deleting post: ' + postError.message)
      } else {
        navigate('/')
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert('An unexpected error occurred')
    } finally {
      setDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading post...</p>
      </div>
    )
  }

  return (
    <div className="edit-post">
      <div className="page-header">
        <h2>✏️ Edit Post</h2>
        <div className="nav-links">
          <Link to={`/post/${id}`} className="back-link">← Back to Post</Link>
          <Link to="/" className="home-link">🏠 Home</Link>
        </div>
      </div>

      <form onSubmit={handleUpdate} className="post-form">
        {/* Title Field */}
        <div className="form-group">
          <label htmlFor="title">Post Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Enter an engaging title for your post..."
            maxLength={100}
            className={errors.title ? 'error' : ''}
          />
          {errors.title && <span className="error-message">{errors.title}</span>}
          <small className="char-count">{formData.title.length}/100</small>
        </div>

        {/* Content Field */}
        <div className="form-group">
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleInputChange}
            placeholder="What's on your mind? Share your thoughts, ideas, or questions..."
            rows={8}
            maxLength={2000}
          />
          <small className="char-count">{formData.content.length}/2000</small>
        </div>

        {/* Image URL Field */}
        <div className="form-group">
          <label htmlFor="image_url">Image URL (optional)</label>
          <input
            type="url"
            id="image_url"
            name="image_url"
            value={formData.image_url}
            onChange={handleInputChange}
            placeholder="https://example.com/image.jpg"
            className={errors.image_url ? 'error' : ''}
          />
          {errors.image_url && <span className="error-message">{errors.image_url}</span>}
          <small className="help-text">Add an image to make your post more engaging</small>
        </div>

        {/* Image Preview */}
        {formData.image_url && isValidUrl(formData.image_url) && (
          <div className="image-preview">
            <h4>Image Preview:</h4>
            <img 
              src={formData.image_url} 
              alt="Preview" 
              onError={(e) => {
                e.target.style.display = 'none'
              }}
            />
          </div>
        )}

        {/* Form Actions */}
        <div className="form-actions">
          <button 
            type="button" 
            className="cancel-btn"
            onClick={() => navigate(`/post/${id}`)}
            disabled={updating || deleting}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="update-btn"
            disabled={updating || deleting || !formData.title.trim()}
          >
            {updating ? 'Updating...' : 'Update Post'}
          </button>
        </div>
      </form>

      {/* Delete Section */}
      <div className="delete-section">
        <h3>⚠️ Danger Zone</h3>
        <p>Permanently delete this post. This action cannot be undone and will also delete all comments.</p>
        
        {!showDeleteConfirm ? (
          <button 
            className="delete-btn"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={updating || deleting}
          >
            🗑️ Delete Post
          </button>
        ) : (
          <div className="delete-confirm">
            <p><strong>Are you sure you want to delete this post?</strong></p>
            <div className="confirm-actions">
              <button 
                className="cancel-delete-btn"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button 
                className="confirm-delete-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Yes, Delete Forever'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EditPost
