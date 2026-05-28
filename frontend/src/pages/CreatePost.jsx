import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPost } from '../api'
import { Upload, X } from 'lucide-react'
import toast from 'react-hot-toast'
import './CreatePost.css'

const CATEGORIES = ['Architecture', 'Art', 'Fashion', 'Food', 'Nature', 'Photography', 'Travel', 'Design']

export default function CreatePost() {
  const navigate = useNavigate()
  const fileRef = useRef()
  const [form, setForm] = useState({ title: '', description: '', category: '' })
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleFile = (file) => {
    if (!file?.type.startsWith('image/')) return toast.error('Please select an image')
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!image) return toast.error('Please upload an image')
    if (!form.title.trim()) return toast.error('Title is required')

    const formData = new FormData()
    formData.append('image', image)
    formData.append('title', form.title)
    if (form.description) formData.append('description', form.description)
    if (form.category) formData.append('category', form.category)

    setLoading(true)
    try {
      const res = await createPost(formData)
      toast.success('Pin created! ✦')
      navigate(`/post/${res.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create post')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-page">
      <div className="create-container">
        <div className="create-header">
          <h1>Create Pin</h1>
          <p>Share something beautiful with the world</p>
        </div>

        <form onSubmit={handleSubmit} className="create-form">
          {/* Upload Area */}
          <div
            className={`upload-area ${dragOver ? 'drag-over' : ''} ${preview ? 'has-preview' : ''}`}
            onClick={() => !preview && fileRef.current.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            {preview ? (
              <>
                <img src={preview} alt="Preview" className="upload-preview" />
                <button
                  type="button"
                  className="remove-image"
                  onClick={(e) => { e.stopPropagation(); setImage(null); setPreview(null) }}
                >
                  <X size={16} />
                </button>
              </>
            ) : (
              <div className="upload-placeholder">
                <div className="upload-icon">
                  <Upload size={28} />
                </div>
                <p className="upload-text">Click or drag to upload</p>
                <p className="upload-hint">PNG, JPG, WEBP up to 10MB</p>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={e => handleFile(e.target.files[0])}
              style={{ display: 'none' }}
            />
          </div>

          {/* Fields */}
          <div className="form-fields">
            <div className="field-group">
              <label>Title *</label>
              <input
                name="title"
                placeholder="Give your pin a name..."
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field-group">
              <label>Description</label>
              <textarea
                name="description"
                placeholder="What's this about?"
                value={form.description}
                onChange={handleChange}
                rows={3}
                style={{ resize: 'vertical' }}
              />
            </div>

            <div className="field-group">
              <label>Category</label>
              <div className="category-chips">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${form.category === cat ? 'selected' : ''}`}
                    onClick={() => setForm(p => ({ ...p, category: p.category === cat ? '' : cat }))}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="create-actions">
              <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>
                Cancel
              </button>
              <button type="submit" className="btn-publish" disabled={loading}>
                {loading ? <div className="spinner" /> : '✦ Publish Pin'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
