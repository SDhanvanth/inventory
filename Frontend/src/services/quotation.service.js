import api from './api'

const quotationService = {
  getQuotations: async (params = {}) => {
    const response = await api.get('/quotations', { params })
    return response.data
  },

  getQuotationById: async (id) => {
    const response = await api.get(`/quotations/${id}`)
    return response.data
  },

  createQuotation: async (quotationData) => {
    const response = await api.post('/quotations', quotationData)
    return response.data
  },

  updateQuotation: async (id, quotationData) => {
    const response = await api.put(`/quotations/${id}`, quotationData)
    return response.data
  },

  deleteQuotation: async (id) => {
    const response = await api.delete(`/quotations/${id}`)
    return response.data
  },

  publishQuotation: async (id) => {
    const response = await api.post(`/quotations/${id}/publish`)
    return response.data
  },

  closeQuotation: async (id) => {
    const response = await api.post(`/quotations/${id}/close`)
    return response.data
  },

  awardQuotation: async (id, retailerId) => {
    const response = await api.post(`/quotations/${id}/award`, { retailerId })
    return response.data
  },

  submitRetailerResponse: async (id, responseData) => {
    const response = await api.post(`/quotations/${id}/retailer-response`, responseData)
    return response.data
  },

  getRetailerResponses: async (quotationId) => {
    const response = await api.get(`/quotations/${quotationId}/responses`)
    return response.data
  },

  getQuotationItems: async (quotationId) => {
    const response = await api.get(`/quotations/${quotationId}/items`)
    return response.data
  },

  addQuotationItem: async (quotationId, itemData) => {
    const response = await api.post(`/quotations/${quotationId}/items`, itemData)
    return response.data
  },

  updateQuotationItem: async (quotationId, itemId, itemData) => {
    const response = await api.put(`/quotations/${quotationId}/items/${itemId}`, itemData)
    return response.data
  },

  deleteQuotationItem: async (quotationId, itemId) => {
    const response = await api.delete(`/quotations/${quotationId}/items/${itemId}`)
    return response.data
  },

  getQuotationStatuses: async () => {
    const response = await api.get('/quotations/statuses')
    return response.data
  },

  exportQuotation: async (id, format = 'pdf') => {
    const response = await api.get(`/quotations/${id}/export`, {
      params: { format },
      responseType: 'blob',
    })
    return response.data
  },
}

export default quotationService