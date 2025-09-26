import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { 
  DocumentTextIcon, 
  CurrencyRupeeIcon,
  CalendarIcon,
  TruckIcon
} from '@heroicons/react/24/outline'
import Card from '../../components/ui/Card'
import Input from '../../components/forms/Input'
import Button from '../../components/forms/Button'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { useApi } from '../../hooks/useApi'
import quotationService from '../../services/quotation.service'
import { formatDate, formatCurrency } from '../../utils/helpers'
import toast from 'react-hot-toast'

const QuotationResponse = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  
  const { data: quotation, loading } = useApi(
    () => quotationService.getQuotationById(id)
  )

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm()

  useEffect(() => {
    if (quotation?.QuotationItems) {
      setItems(quotation.QuotationItems.map(item => ({
        ...item,
        unit_price: '',
        discount_percentage: 0,
        tax_percentage: 18, // Default GST
        notes: '',
      })))
    }
  }, [quotation])

  const calculateItemTotal = (item) => {
    const unitPrice = parseFloat(item.unit_price) || 0
    const quantity = parseFloat(item.requested_quantity) || 0
    const discount = parseFloat(item.discount_percentage) || 0
    const tax = parseFloat(item.tax_percentage) || 0
    
    const subtotal = unitPrice * quantity
    const discountAmount = (subtotal * discount) / 100
    const afterDiscount = subtotal - discountAmount
    const taxAmount = (afterDiscount * tax) / 100
    
    return afterDiscount + taxAmount
  }

  const calculateGrandTotal = () => {
    return items.reduce((total, item) => total + calculateItemTotal(item), 0)
  }

  const updateItem = (index, field, value) => {
    const updatedItems = [...items]
    updatedItems[index][field] = value
    setItems(updatedItems)
  }

  const onSubmit = async (data) => {
    try {
      const responseData = {
        payment_terms: data.payment_terms,
        delivery_terms: data.delivery_terms,
        notes: data.notes,
        total_amount: calculateGrandTotal(),
        items: items.map(item => ({
          quotation_item_id: item.quotation_item_id,
          unit_price: parseFloat(item.unit_price),
          quantity: parseFloat(item.requested_quantity),
          discount_percentage: parseFloat(item.discount_percentage) || 0,
          tax_percentage: parseFloat(item.tax_percentage) || 0,
          notes: item.notes,
        })),
      }
      
      await quotationService.submitRetailerResponse(id, responseData)
      toast.success('Response submitted successfully')
      navigate('/retailer/quotations')
    } catch (error) {
      toast.error('Failed to submit response')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Submit Quotation Response</h1>
        <p className="text-gray-600">Provide your pricing for quotation {quotation?.quotation_number}</p>
      </div>

      {/* Quotation Details */}
      <Card>
        <div className="flex items-center mb-4">
          <DocumentTextIcon className="h-6 w-6 text-gray-400 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900">Quotation Details</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600">Quotation Name</p>
            <p className="font-medium">{quotation?.quotation_name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Type</p>
            <p className="font-medium capitalize">{quotation?.quotation_type}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Valid Until</p>
            <p className="font-medium">{formatDate(quotation?.validity_until)}</p>
          </div>
        </div>
        
        {quotation?.notes && (
          <div className="mt-4">
            <p className="text-sm text-gray-600">Notes</p>
            <p className="text-gray-700">{quotation.notes}</p>
          </div>
        )}
      </Card>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Items Pricing */}
        <Card>
          <div className="flex items-center mb-4">
            <CurrencyRupeeIcon className="h-6 w-6 text-gray-400 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Item Pricing</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discount %</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tax %</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {items.map((item, index) => (
                  <tr key={item.quotation_item_id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{item.Item?.item_name}</p>
                      <p className="text-sm text-gray-500">{item.Item?.item_code}</p>
                    </td>
                    <td className="px-4 py-3">
                      {item.requested_quantity} {item.unit_of_measure}
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                        className="w-24"
                        required
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={item.discount_percentage}
                        onChange={(e) => updateItem(index, 'discount_percentage', e.target.value)}
                        className="w-20"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.tax_percentage}
                        onChange={(e) => updateItem(index, 'tax_percentage', e.target.value)}
                        className="w-20"
                      />
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {formatCurrency(calculateItemTotal(item))}
                    </td>
                  </tr>
                ))}
              </tbody>
                            <tfoot className="bg-gray-50">
                <tr>
                  <td colSpan="5" className="px-4 py-3 text-right font-medium">
                    Grand Total:
                  </td>
                  <td className="px-4 py-3 font-bold text-lg">
                    {formatCurrency(calculateGrandTotal())}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>

        {/* Terms and Conditions */}
        <Card>
          <div className="flex items-center mb-4">
            <CalendarIcon className="h-6 w-6 text-gray-400 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Terms and Conditions</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment Terms
              </label>
              <textarea
                {...register('payment_terms', { required: 'Payment terms are required' })}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="e.g., 30% advance, 70% on delivery"
              />
              {errors.payment_terms && (
                <p className="mt-1 text-sm text-red-600">{errors.payment_terms.message}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Terms
              </label>
              <textarea
                {...register('delivery_terms', { required: 'Delivery terms are required' })}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="e.g., Delivery within 15 days from PO"
              />
              {errors.delivery_terms && (
                <p className="mt-1 text-sm text-red-600">{errors.delivery_terms.message}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Additional Notes (Optional)
              </label>
              <textarea
                {...register('notes')}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Any additional information..."
              />
            </div>
          </div>
        </Card>

        {/* Actions */}
        <div className="flex justify-end space-x-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/retailer/quotations')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={isSubmitting}
          >
            Submit Response
          </Button>
        </div>
      </form>
    </div>
  )
}

export default QuotationResponse