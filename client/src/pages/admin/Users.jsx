import { useState } from 'react'
import {
    Search, Plus, Edit2, Trash2, X, Users, UserCheck,
    Mail, Phone, Shield, ChevronDown
} from 'lucide-react'
import Swal from 'sweetalert2'

const AdminUsers = () => {
    const [searchQuery, setSearchQuery] = useState('')
    const [roleFilter, setRoleFilter] = useState('all')
    const [showModal, setShowModal] = useState(false)
    const [editingUser, setEditingUser] = useState(null)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        role: 'student',
        password: ''
    })

    // Mock users data
    const users = [
        {
            id: 1,
            name: 'สมชาย ใจดี',
            email: 'somchai@example.com',
            phone: '081-234-5678',
            role: 'student',
            bookings: 5,
            joinedAt: '10 ม.ค. 2026',
            status: 'active'
        },
        {
            id: 2,
            name: 'วิไล สว่างใจ',
            email: 'wilai@example.com',
            phone: '089-876-5432',
            role: 'student',
            bookings: 3,
            joinedAt: '12 ม.ค. 2026',
            status: 'active'
        },
        {
            id: 3,
            name: 'ดร.วิชัย นักวิจัย',
            email: 'wichai@example.com',
            phone: '086-111-2222',
            role: 'teacher',
            bookings: 12,
            joinedAt: '5 ม.ค. 2026',
            status: 'active'
        },
        {
            id: 4,
            name: 'ผศ.ดร.สุภาพร เก่ง',
            email: 'supaporn@example.com',
            phone: '087-333-4444',
            role: 'teacher',
            bookings: 8,
            joinedAt: '8 ม.ค. 2026',
            status: 'active'
        },
        {
            id: 5,
            name: 'รศ.ดร.มานะ พยายาม',
            email: 'mana@example.com',
            phone: '084-555-6666',
            role: 'teacher',
            bookings: 15,
            joinedAt: '3 ม.ค. 2026',
            status: 'active'
        },
        {
            id: 6,
            name: 'สมศักดิ์ รักเรียน',
            email: 'somsak@example.com',
            phone: '082-777-8888',
            role: 'student',
            bookings: 2,
            joinedAt: '15 ม.ค. 2026',
            status: 'active'
        },
        {
            id: 7,
            name: 'Admin System',
            email: 'admin@example.com',
            phone: '080-000-0000',
            role: 'admin',
            bookings: 0,
            joinedAt: '1 ม.ค. 2026',
            status: 'active'
        },
        {
            id: 8,
            name: 'พิมพ์ลดา อ่อนน้อม',
            email: 'pimlada@example.com',
            phone: '088-999-0000',
            role: 'student',
            bookings: 4,
            joinedAt: '16 ม.ค. 2026',
            status: 'inactive'
        },
    ]

    const filteredUsers = users
        .filter(u => roleFilter === 'all' || u.role === roleFilter)
        .filter(u =>
            searchQuery === '' ||
            u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.email.toLowerCase().includes(searchQuery.toLowerCase())
        )

    const getRoleConfig = (role) => {
        const config = {
            student: { label: 'นักศึกษา', bgColor: 'bg-blue-100', textColor: 'text-blue-700', iconBg: 'bg-blue-500' },
            teacher: { label: 'อาจารย์', bgColor: 'bg-emerald-100', textColor: 'text-emerald-700', iconBg: 'bg-emerald-500' },
            admin: { label: 'ผู้ดูแลระบบ', bgColor: 'bg-purple-100', textColor: 'text-purple-700', iconBg: 'bg-purple-500' }
        }
        return config[role]
    }

    const openAddModal = () => {
        setEditingUser(null)
        setFormData({
            name: '',
            email: '',
            phone: '',
            role: 'student',
            password: ''
        })
        setShowModal(true)
    }

    const openEditModal = (user) => {
        setEditingUser(user)
        setFormData({
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            password: ''
        })
        setShowModal(true)
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        if (editingUser) {
            Swal.fire({ icon: 'success', title: 'สำเร็จ!', text: 'แก้ไขข้อมูลผู้ใช้เรียบร้อยแล้ว', confirmButtonColor: '#8b5cf6' })
        } else {
            Swal.fire({ icon: 'success', title: 'สำเร็จ!', text: 'เพิ่มผู้ใช้ใหม่เรียบร้อยแล้ว', confirmButtonColor: '#8b5cf6' })
        }
        setShowModal(false)
    }

    const handleDelete = async (user) => {
        if (user.role === 'admin') {
            Swal.fire({ icon: 'error', title: 'ไม่สามารถลบได้', text: 'ไม่สามารถลบบัญชีผู้ดูแลระบบได้', confirmButtonColor: '#8b5cf6' })
            return
        }
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: `ต้องการลบบัญชี "${user.name}" หรือไม่?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ลบ',
            cancelButtonText: 'ยกเลิก'
        })
        if (result.isConfirmed) {
            Swal.fire({ icon: 'success', title: 'ลบแล้ว!', text: 'ลบบัญชีผู้ใช้เรียบร้อยแล้ว', confirmButtonColor: '#8b5cf6' })
        }
    }

    const userCounts = {
        all: users.length,
        student: users.filter(u => u.role === 'student').length,
        teacher: users.filter(u => u.role === 'teacher').length,
        admin: users.filter(u => u.role === 'admin').length,
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">จัดการผู้ใช้</h1>
                    <p className="text-gray-500 mt-1">เพิ่ม แก้ไข หรือลบข้อมูลผู้ใช้ในระบบ</p>
                </div>
                <button
                    onClick={openAddModal}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium rounded-xl shadow-lg shadow-primary-500/30 hover:shadow-xl transition-all"
                >
                    <Plus className="w-5 h-5" />
                    เพิ่มผู้ใช้ใหม่
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl p-4 border border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Users className="w-5 h-5 text-gray-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-800">{userCounts.all}</p>
                            <p className="text-xs text-gray-500">ผู้ใช้ทั้งหมด</p>
                        </div>
                    </div>
                </div>
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                            <Users className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-blue-700">{userCounts.student}</p>
                            <p className="text-xs text-blue-600">นักศึกษา</p>
                        </div>
                    </div>
                </div>
                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                            <UserCheck className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-emerald-700">{userCounts.teacher}</p>
                            <p className="text-xs text-emerald-600">อาจารย์</p>
                        </div>
                    </div>
                </div>
                <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                            <Shield className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-purple-700">{userCounts.admin}</p>
                            <p className="text-xs text-purple-600">ผู้ดูแล</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 flex flex-col md:flex-row gap-4">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="ค้นหาชื่อหรืออีเมล..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition-all"
                    />
                </div>

                {/* Role Filter */}
                <div className="flex gap-2">
                    {[
                        { value: 'all', label: 'ทั้งหมด' },
                        { value: 'student', label: 'นักศึกษา' },
                        { value: 'teacher', label: 'อาจารย์' },
                        { value: 'admin', label: 'ผู้ดูแล' },
                    ].map((role) => (
                        <button
                            key={role.value}
                            onClick={() => setRoleFilter(role.value)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${roleFilter === role.value
                                ? 'bg-primary-500 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {role.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">ผู้ใช้</th>
                                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">ติดต่อ</th>
                                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">บทบาท</th>
                                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">การจอง</th>
                                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">วันที่สมัคร</th>
                                <th className="text-center py-4 px-6 text-sm font-semibold text-gray-600">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((user) => {
                                const roleConfig = getRoleConfig(user.role)

                                return (
                                    <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 ${roleConfig.iconBg} rounded-full flex items-center justify-center text-white font-semibold`}>
                                                    {user.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-800">{user.name}</p>
                                                    {user.status === 'inactive' && (
                                                        <span className="text-xs text-red-500">ไม่ได้ใช้งาน</span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Mail className="w-4 h-4" />
                                                    {user.email}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                    <Phone className="w-4 h-4" />
                                                    {user.phone}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${roleConfig.bgColor} ${roleConfig.textColor}`}>
                                                {roleConfig.label}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className="text-gray-800 font-medium">{user.bookings}</span>
                                            <span className="text-gray-500 text-sm"> ครั้ง</span>
                                        </td>
                                        <td className="py-4 px-6 text-gray-600">
                                            {user.joinedAt}
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex justify-center gap-2">
                                                <button
                                                    onClick={() => openEditModal(user)}
                                                    className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                {user.role !== 'admin' && (
                                                    <button
                                                        onClick={() => handleDelete(user)}
                                                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>

                {filteredUsers.length === 0 && (
                    <div className="p-12 text-center">
                        <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">ไม่พบผู้ใช้</h3>
                        <p className="text-gray-500">ไม่มีผู้ใช้ตามเงื่อนไขที่เลือก</p>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg animate-scale-in">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-800">
                                {editingUser ? 'แก้ไขข้อมูลผู้ใช้' : 'เพิ่มผู้ใช้ใหม่'}
                            </h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            {/* Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    ชื่อ-นามสกุล
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                    placeholder="กรอกชื่อ-นามสกุล"
                                    required
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    อีเมล
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                    placeholder="email@example.com"
                                    required
                                />
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    เบอร์โทรศัพท์
                                </label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                    placeholder="08x-xxx-xxxx"
                                    required
                                />
                            </div>

                            {/* Role */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    บทบาท
                                </label>
                                <div className="grid grid-cols-3 gap-3">
                                    {[
                                        { value: 'student', label: 'นักศึกษา' },
                                        { value: 'teacher', label: 'อาจารย์' },
                                        { value: 'admin', label: 'ผู้ดูแล' },
                                    ].map((role) => (
                                        <button
                                            key={role.value}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, role: role.value })}
                                            className={`px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${formData.role === role.value
                                                ? 'border-primary-500 bg-primary-50 text-primary-700'
                                                : 'border-gray-100 hover:border-gray-200'
                                                }`}
                                        >
                                            {role.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    {editingUser ? 'รหัสผ่านใหม่ (ไม่กรอกหากไม่ต้องการเปลี่ยน)' : 'รหัสผ่าน'}
                                </label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                    placeholder="••••••••"
                                    {...(!editingUser && { required: true })}
                                    minLength={8}
                                />
                            </div>

                            {/* Submit */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-5 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-5 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:shadow-xl transition-all"
                                >
                                    {editingUser ? 'บันทึก' : 'เพิ่มผู้ใช้'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminUsers
