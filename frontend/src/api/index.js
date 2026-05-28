import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// Attach token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto logout on 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const registerUser = (data) => api.post('/auth/register', data)
export const loginUser = (data) => api.post('/auth/login', data)
export const getMe = () => api.get('/auth/me')

// Posts
export const getPosts = (params) => api.get('/posts', { params })
export const getPost = (id) => api.get(`/posts/${id}`)
export const createPost = (formData) => api.post('/posts', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const deletePost = (id) => api.delete(`/posts/${id}`)
export const toggleLike = (id) => api.post(`/posts/${id}/like`)
export const toggleSave = (id) => api.post(`/posts/${id}/save`)

// Users
export const getUserProfile = (username) => api.get(`/users/${username}`)
export const getUserPosts = (username) => api.get(`/users/${username}/posts`)
export const getSavedPosts = (username) => api.get(`/users/${username}/saved`)
export const updateProfile = (data) => api.put('/users/me/update', data)

// Comments
export const getComments = (postId) => api.get(`/comments/post/${postId}`)
export const addComment = (data) => api.post('/comments', data)
export const deleteComment = (id) => api.delete(`/comments/${id}`)

export default api
