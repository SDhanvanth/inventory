import api from './api'

const userService = {
  getUsers: async (params = {}) => {
    const response = await api.get('/users', { params })
    return response.data
  },

  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`)
    return response.data
  },

  createUser: async (userData) => {
    const response = await api.post('/users', userData)
    return response.data
  },

  updateUser: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData)
    return response.data
  },

  deleteUser: async (id) => {
    const response = await api.delete(`/users/${id}`)
    return response.data
  },

  getProfile: async () => {
    const response = await api.get('/users/profile/me')
    return response.data
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/users/profile/me', profileData)
    return response.data
  },

  changePassword: async (passwordData) => {
    const response = await api.post('/users/change-password', passwordData)
    return response.data
  },

  getUserTypes: async () => {
    const response = await api.get('/users/types')
    return response.data
  },
}

export default userService