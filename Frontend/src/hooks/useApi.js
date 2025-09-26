import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'

export const useApi = (apiFunc, immediate = true) => {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const execute = useCallback(
    async (...args) => {
      try {
        setLoading(true)
        setError(null)
        const response = await apiFunc(...args)
        setData(response)
        return response
      } catch (err) {
        const errorMessage = err.response?.data?.message || err.message || 'An error occurred'
        setError(errorMessage)
        toast.error(errorMessage)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [apiFunc]
  )

  useEffect(() => {
    if (immediate) {
      execute()
    }
  }, [execute, immediate])

  return {
    data,
    error,
    loading,
    execute,
    setData,
  }
}

export const usePaginatedApi = (apiFunc, initialPage = 1, initialLimit = 10) => {
  const [data, setData] = useState([])
  const [pagination, setPagination] = useState({
    page: initialPage,
    limit: initialLimit,
    total: 0,
    totalPages: 0,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchData = useCallback(
    async (page = pagination.page, limit = pagination.limit, ...args) => {
      try {
        setLoading(true)
        setError(null)
        const response = await apiFunc({ page, limit, ...args })
        setData(response.data || response.items || [])
        setPagination(response.pagination || {
          page,
          limit,
          total: response.total || 0,
          totalPages: response.totalPages || Math.ceil((response.total || 0) / limit),
        })
        return response
      } catch (err) {
        const errorMessage = err.response?.data?.message || err.message || 'An error occurred'
        setError(errorMessage)
        toast.error(errorMessage)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [apiFunc, pagination.page, pagination.limit]
  )

  const goToPage = (page) => {
    fetchData(page)
  }

  const nextPage = () => {
    if (pagination.page < pagination.totalPages) {
      fetchData(pagination.page + 1)
    }
  }

  const previousPage = () => {
    if (pagination.page > 1) {
      fetchData(pagination.page - 1)
    }
  }

  return {
    data,
    pagination,
    loading,
    error,
    fetchData,
    goToPage,
    nextPage,
    previousPage,
  }
}