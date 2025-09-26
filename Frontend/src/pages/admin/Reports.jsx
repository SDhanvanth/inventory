import { useState } from 'react'
import { 
  DocumentArrowDownIcon, 
  CalendarIcon,
  ChartBarIcon,
  DocumentTextIcon,
  CurrencyRupeeIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline'
import Card from '../../components/ui/Card'
import Button from '../../components/forms/Button'
import Select from '../../components/forms/Select'
import { formatDate, formatCurrency } from '../../utils/helpers'

const Reports = () => {
  const [reportType, setReportType] = useState('quotations')
  const [dateRange, setDateRange] = useState('month')

  const reportTypes = [
    { value: 'quotations', label: 'Quotations Report', icon: DocumentTextIcon },
    { value: 'revenue', label: 'Revenue Report', icon: CurrencyRupeeIcon },
    { value: 'users', label: 'User Activity Report', icon: UserGroupIcon },
    { value: 'inventory', label: 'Inventory Report', icon: ChartBarIcon },
  ]

  const dateRangeOptions = [
    { value: 'week', label: 'Last Week' },
    { value: 'month', label: 'Last Month' },
    { value: 'quarter', label: 'Last Quarter' },
    { value: 'year', label: 'Last Year' },
    { value: 'custom', label: 'Custom Range' },
  ]

  const summaryStats = {
    quotations: {
      total: 234,
      awarded: 156,
      pending: 45,
      cancelled: 33,
      totalValue: 4567890,
    },
    revenue: {
      total: 8901234,
      growth: 12.5,
      topStore: 'Store ABC',
      topRetailer: 'XYZ Suppliers',
    },
  }

  const handleExport = (format) => {
    // Implement export logic
    console.log(`Exporting ${reportType} report in ${format} format`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-600">Generate and export system reports</p>
      </div>

      {/* Report Selection */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Select
            label="Report Type"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            options={reportTypes.map(rt => ({ value: rt.value, label: rt.label }))}
          />
          <Select
            label="Date Range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            options={dateRangeOptions}
          />
          <div className="flex items-end space-x-2">
            <Button
              icon={DocumentArrowDownIcon}
              onClick={() => handleExport('pdf')}
            >
              Export PDF
            </Button>
            <Button
              variant="secondary"
              icon={DocumentArrowDownIcon}
              onClick={() => handleExport('csv')}
            >
              Export CSV
            </Button>
          </div>
        </div>
      </Card>

      {/* Report Summary */}
      {reportType === 'quotations' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Quotations</p>
                <p className="text-2xl font-bold text-gray-900">
                  {summaryStats.quotations.total}
                </p>
              </div>
              <DocumentTextIcon className="h-8 w-8 text-blue-500" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Awarded</p>
                <p className="text-2xl font-bold text-green-600">
                  {summaryStats.quotations.awarded}
                </p>
              </div>
              <ChartBarIcon className="h-8 w-8 text-green-500" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {summaryStats.quotations.pending}
                </p>
              </div>
              <CalendarIcon className="h-8 w-8 text-yellow-500" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(summaryStats.quotations.totalValue)}
                </p>
              </div>
              <CurrencyRupeeIcon className="h-8 w-8 text-purple-500" />
            </div>
          </Card>
        </div>
      )}

      {/* Detailed Report */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Detailed Report
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reference
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Value
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[1, 2, 3, 4, 5].map((item) => (
                <tr key={item}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(new Date())}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    QT-2024-00{item}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    Regular
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      Completed
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(Math.random() * 100000)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

export default Reports