import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../client'
import './CreatePost.css'

const CreatePost = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image_url: ''
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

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

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('Posts')
        .insert([
          {
            title: formData.title.trim(),
            content: formData.content.trim(),
            image_url: formData.image_url.trim() || null,
            upvotes: 0
          }
        ])
        .select()

      if (error) {
        console.error('Error creating post:', error)
        alert('Error creating post: ' + error.message)
      } else {
        console.log('Post created successfully:', data)
        navigate('/')
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-post">
      <div className="page-header">
        <h2>✏️ Create New Post</h2>
        <p>Share something amazing with the community</p>
      </div>

      <form onSubmit={handleSubmit} className="post-form">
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

        {/* Post Preview */}
        {formData.title && (
          <div className="post-preview">
            <h4>Post Preview:</h4>
            <div className="preview-card">
              <div className="preview-header">
                <h3>{formData.title}</h3>
                <span>Just now</span>
              </div>
              {formData.image_url && isValidUrl(formData.image_url) && (
                <div className="preview-image">
                  <img src={formData.image_url} alt="Preview" />
                </div>
              )}
              {formData.content && (
                <div className="preview-content">
                  <p>{formData.content}</p>
                </div>
              )}
              <div className="preview-stats">
                <span>👍 0</span>
                <span>💬 Comments</span>
              </div>
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="form-actions">
          <button 
            type="button" 
            className="cancel-btn"
            onClick={() => navigate('/')}
            disabled={loading}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading || !formData.title.trim()}
          >
            {loading ? 'Creating...' : 'Create Post'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreatePost
