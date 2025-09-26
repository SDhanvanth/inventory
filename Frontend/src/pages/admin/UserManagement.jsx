import { useState, useEffect } from 'react'
import { PlusIcon, PencilIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline'
import Card from '../../components/ui/Card'
import Table from '../../components/ui/Table'
import Button from '../../components/forms/Button'
import Input from '../../components/forms/Input'
import Select from '../../components/forms/Select'
import Modal from '../../components/ui/Modal'
import { useApi } from '../../hooks/useApi'
import userService from '../../services/user.service'
import { formatDate, getUserTypeColor } from '../../utils/helpers'
import toast from 'react-hot-toast'

const UserManagement = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  
  const { data: users, loading, execute: fetchUsers } = useApi(
    () => userService.getUsers({ search: searchTerm, type_id: filterType }),
    false
  )

  useEffect(() => {
    fetchUsers()
  }, [searchTerm, filterType])

  const columns = [
    {
      key: 'username',
      label: 'Username',
      sortable: true,
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
    },
    {
      key: 'type',
      label: 'Type',
      render: (_, user) => (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getUserTypeColor(user.UserType?.type_name)}`}>
          {user.UserType?.type_name}
        </span>
      ),
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (isActive) => (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
          isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'created_on',
      label: 'Created',
      sortable: true,
      render: (date) => formatDate(date),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, user) => (
        <div className="flex space-x-2">
          <button
            onClick={() => handleView(user)}
            className="text-blue-600 hover:text-blue-900"
          >
            <EyeIcon className="h-5 w-5" />
          </button>
          <button
            onClick={() => handleEdit(user)}
            className="text-yellow-600 hover:text-yellow-900"
          >
            <PencilIcon className="h-5 w-5" />
          </button>
          <button
            onClick={() => handleDelete(user)}
            className="text-red-600 hover:text-red-900"
          >
            <TrashIcon className="h-5 w-5" />
          </button>
        </div>
      ),
    },
  ]

  const handleView = (user) => {
    setSelectedUser(user)
    // Implement view logic
  }

  const handleEdit = (user) => {
    setSelectedUser(user)
    // Implement edit logic
  }

  const handleDelete = async (user) => {
    if (window.confirm(`Are you sure you want to delete ${user.username}?`)) {
      try {
        await userService.deleteUser(user.user_id)
        toast.success('User deleted successfully')
        fetchUsers()
      } catch (error) {
        toast.error('Failed to delete user')
      }
    }
  }

  const userTypeOptions = [
    { value: '', label: 'All Types' },
    { value: '1', label: 'Admin' },
    { value: '2', label: 'Store' },
    { value: '3', label: 'Retailer' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600">Manage system users and permissions</p>
        </div>
        <Button
          icon={PlusIcon}
          onClick={() => setShowCreateModal(true)}
        >
          Add User
        </Button>
      </div>

      <Card>
                <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            options={userTypeOptions}
          />
        </div>

        <Table
          columns={columns}
          data={users?.users || []}
          loading={loading}
          emptyMessage="No users found"
        />
      </Card>

      {/* Create/Edit User Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New User"
        size="md"
      >
        <form className="space-y-4">
          <Input
            label="Username"
            placeholder="Enter username"
            required
          />
          <Input
            label="Email"
            type="email"
            placeholder="Enter email"
            required
          />
          <Select
            label="User Type"
            options={userTypeOptions.slice(1)}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="Enter password"
            required
          />
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              Create User
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default UserManagement