import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  EyeIcon, 
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'
import Card from '../../components/ui/Card'
import Table from '../../components/ui/Table'
import Button from '../../components/forms/Button'
import Input from '../../components/forms/Input'
import Select from '../../components/forms/Select'
import { useApi } from '../../hooks/useApi'
import quotationService from '../../services/quotation.service'
import { formatDate, formatCurrency, getStatusColor } from '../../utils/helpers'

const QuotationList = () => {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  
  const { data: quotations, loading, execute: fetchQuotations } = useApi(
    () => quotationService.getQuotations({ search: searchTerm, status: statusFilter }),
    false
  )

  useEffect(() => {
    fetchQuotations()
  }, [searchTerm, statusFilter])

  const columns = [
    {
      key: 'quotation_number',
      label: 'Quotation No.',
      sortable: true,
    },
    {
      key: 'quotation_name',
      label: 'Title',
      sortable: true,
    },
    {
      key: 'items_count',
      label: 'Items',
      render: (_, quotation) => quotation.QuotationItems?.length || 0,
    },
    {
      key: 'validity_until',
      label: 'Deadline',
      sortable: true,
      render: (date) => formatDate(date),
    },
    {
      key: 'response_status',
      label: 'Response Status',
      render: (_, quotation) => {
        // Check if retailer has responded
        const hasResponded = false // This should check actual response status
        if (hasResponded) {
          return <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">Responded</span>
        }
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">Pending</span>
      },
    },
    {
      key: 'status',
      label: 'Quotation Status',
      render: (_, quotation) => (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(quotation.QuotationStatus?.status_name)}`}>
          {quotation.QuotationStatus?.status_name}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, quotation) => (
        <div className="flex space-x-2">
          <button
            onClick={() => handleView(quotation)}
            className="text-blue-600 hover:text-blue-900"
            title="View Details"
          >
            <EyeIcon className="h-5 w-5" />
          </button>
          {quotation.QuotationStatus?.status_name === 'published' && (
            <Button
              size="sm"
              onClick={() => handleRespond(quotation)}
            >
              Respond
            </Button>
          )}
        </div>
      ),
    },
  ]

  const handleView = (quotation) => {
    navigate(`/retailer/quotations/${quotation.quotation_id}`)
  }

  const handleRespond = (quotation) => {
    navigate(`/retailer/quotations/${quotation.quotation_id}/respond`)
  }

  const statusOptions = [
    { value: '', label: 'All Quotations' },
    { value: 'published', label: 'Active' },
    { value: 'closed', label: 'Closed' },
    { value: 'awarded', label: 'Awarded' },
  ]

  const stats = [
    {
      title: 'Total Quotations',
      value: quotations?.pagination?.total || 0,
      icon: DocumentTextIcon,
      color: 'bg-blue-500',
    },
    {
      title: 'Pending Response',
      value: 5, // Calculate from actual data
      icon: ClockIcon,
      color: 'bg-yellow-500',
    },
    {
      title: 'Responded',
      value: 12, // Calculate from actual data
      icon: CheckCircleIcon,
      color: 'bg-green-500',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Quotations</h1>
        <p className="text-gray-600">View and respond to quotation requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${stat.color} bg-opacity-10`}>
                <stat.icon className={`h-8 w-8 ${stat.color.replace('bg-', 'text-')}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Quotations Table */}
      <Card>
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            placeholder="Search quotations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={statusOptions}
          />
        </div>

        <Table
          columns={columns}
          data={quotations?.quotations || []}
          loading={loading}
          emptyMessage="No quotations found"
        />
      </Card>
    </div>
  )
}

export default QuotationList