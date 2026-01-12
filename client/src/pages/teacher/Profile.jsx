import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    User, Mail, Phone, Lock, Eye, EyeOff, Camera, Save, ArrowLeft, Briefcase, Loader2
} from 'lucide-react'
import Swal from 'sweetalert2'
import { authApi } from '../../services/api'

const TeacherProfile = () => {
    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)
    const [showNewPassword, setShowNewPassword] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        employee_id: '',
        position: '',
        faculty: '',
        department: '',
        office: ''
    })

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })

    // Fetch profile on mount
    useEffect(() => {
        fetchProfile()
    }, [])

    const fetchProfile = async () => {
        try {
            const data = await authApi.getProfile()
            setFormData({
                name: data.name || '',
                email: data.email || '',
                phone: data.phone || '',
                employee_id: data.employee_id || '',
                position: data.position || '',
                faculty: data.faculty || '',
                department: data.department || '',
                office: data.office || ''
            })
        } catch (error) {
            console.error('Failed to fetch profile:', error)
            Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: 'ไม่สามารถโหลดข้อมูลโปรไฟล์ได้', confirmButtonColor: '#8b5cf6' })
        }
        setLoading(false)
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handlePasswordChange = (e) => {
        setPasswordData({ ...passwordData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            await authApi.updateProfile({
                name: formData.name,
                phone: formData.phone,
                position: formData.position,
                faculty: formData.faculty,
                department: formData.department,
                office: formData.office
            })
            // Update localStorage
            const currentUser = authApi.getCurrentUser()
            if (currentUser) {
                localStorage.setItem('user', JSON.stringify({ ...currentUser, name: formData.name }))
            }
            setIsEditing(false)
            Swal.fire({ icon: 'success', title: 'บันทึกแล้ว!', text: 'บันทึกข้อมูลเรียบร้อยแล้ว', confirmButtonColor: '#8b5cf6' })
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message, confirmButtonColor: '#8b5cf6' })
        }
        setSaving(false)
    }

    const handlePasswordSubmit = async (e) => {
        e.preventDefault()
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            Swal.fire({ icon: 'error', title: 'รหัสผ่านไม่ตรงกัน', text: 'กรุณาตรวจสอบรหัสผ่านใหม่', confirmButtonColor: '#8b5cf6' })
            return
        }
        if (passwordData.newPassword.length < 8) {
            Swal.fire({ icon: 'warning', title: 'รหัสผ่านสั้นเกินไป', text: 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร', confirmButtonColor: '#8b5cf6' })
            return
        }
        setSaving(true)
        try {
            await authApi.changePassword(passwordData.currentPassword, passwordData.newPassword)
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
            Swal.fire({ icon: 'success', title: 'สำเร็จ!', text: 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว', confirmButtonColor: '#8b5cf6' })
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message || 'รหัสผ่านปัจจุบันไม่ถูกต้อง', confirmButtonColor: '#8b5cf6' })
        }
        setSaving(false)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/teacher')}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">โปรไฟล์ของฉัน</h1>
                    <p className="text-gray-500 mt-1">ดูและแก้ไขข้อมูลส่วนตัว</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Card */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="text-center">
                        <div className="relative inline-block">
                            <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto">
                                {formData.name?.charAt(0) || 'U'}
                            </div>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800 mt-4">{formData.name}</h3>
                        <p className="text-gray-500">{formData.email}</p>
                        <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium mt-3">
                            อาจารย์
                        </span>
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-100 space-y-3">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">รหัสพนักงาน</span>
                            <span className="font-medium text-gray-800">{formData.employee_id || '-'}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">ตำแหน่ง</span>
                            <span className="font-medium text-gray-800">{formData.position || '-'}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">คณะ</span>
                            <span className="font-medium text-gray-800">{formData.faculty || '-'}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">สาขา</span>
                            <span className="font-medium text-gray-800">{formData.department || '-'}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">ห้องทำงาน</span>
                            <span className="font-medium text-gray-800">{formData.office || '-'}</span>
                        </div>
                    </div>
                </div>

                {/* Edit Profile Form */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Personal Info */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-800">ข้อมูลส่วนตัว</h3>
                            {!isEditing ? (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="px-4 py-2 text-primary-600 bg-primary-50 rounded-lg font-medium hover:bg-primary-100 transition-colors"
                                >
                                    แก้ไข
                                </button>
                            ) : (
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                                >
                                    ยกเลิก
                                </button>
                            )}
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Name */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        ชื่อ-นามสกุล
                                    </label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl transition-all ${isEditing
                                                ? 'bg-white border-gray-200 focus:border-primary-500 focus:outline-none'
                                                : 'bg-gray-50 border-gray-100 text-gray-600'
                                                }`}
                                        />
                                    </div>
                                </div>

                                {/* Email - Disabled */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        อีเมล
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="email"
                                            value={formData.email}
                                            disabled
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl text-gray-600"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">ไม่สามารถแก้ไขอีเมลได้</p>
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        เบอร์โทรศัพท์
                                    </label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl transition-all ${isEditing
                                                ? 'bg-white border-gray-200 focus:border-primary-500 focus:outline-none'
                                                : 'bg-gray-50 border-gray-100 text-gray-600'
                                                }`}
                                        />
                                    </div>
                                </div>

                                {/* Employee ID - Disabled */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        รหัสพนักงาน
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.employee_id}
                                        disabled
                                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl text-gray-600"
                                    />
                                    <p className="text-xs text-gray-400 mt-1">ไม่สามารถแก้ไขได้</p>
                                </div>

                                {/* Position */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        ตำแหน่ง
                                    </label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            name="position"
                                            value={formData.position}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl transition-all ${isEditing
                                                ? 'bg-white border-gray-200 focus:border-primary-500 focus:outline-none'
                                                : 'bg-gray-50 border-gray-100 text-gray-600'
                                                }`}
                                        />
                                    </div>
                                </div>

                                {/* Office */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        ห้องทำงาน
                                    </label>
                                    <input
                                        type="text"
                                        name="office"
                                        value={formData.office}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                        className={`w-full px-4 py-3 border-2 rounded-xl transition-all ${isEditing
                                            ? 'bg-white border-gray-200 focus:border-primary-500 focus:outline-none'
                                            : 'bg-gray-50 border-gray-100 text-gray-600'
                                            }`}
                                    />
                                </div>

                                {/* Faculty */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        คณะ
                                    </label>
                                    <input
                                        type="text"
                                        name="faculty"
                                        value={formData.faculty}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                        className={`w-full px-4 py-3 border-2 rounded-xl transition-all ${isEditing
                                            ? 'bg-white border-gray-200 focus:border-primary-500 focus:outline-none'
                                            : 'bg-gray-50 border-gray-100 text-gray-600'
                                            }`}
                                    />
                                </div>

                                {/* Department */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        สาขา
                                    </label>
                                    <input
                                        type="text"
                                        name="department"
                                        value={formData.department}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                        className={`w-full px-4 py-3 border-2 rounded-xl transition-all ${isEditing
                                            ? 'bg-white border-gray-200 focus:border-primary-500 focus:outline-none'
                                            : 'bg-gray-50 border-gray-100 text-gray-600'
                                            }`}
                                    />
                                </div>
                            </div>

                            {isEditing && (
                                <div className="flex justify-end pt-4">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/30 hover:shadow-xl transition-all disabled:opacity-50"
                                    >
                                        {saving ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                <Save className="w-5 h-5" />
                                                <span>บันทึกข้อมูล</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </form>
                    </div>

                    {/* Change Password */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800 mb-6">เปลี่ยนรหัสผ่าน</h3>

                        <form onSubmit={handlePasswordSubmit} className="space-y-5">
                            {/* Current Password */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    รหัสผ่านปัจจุบัน
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="currentPassword"
                                        value={passwordData.currentPassword}
                                        onChange={handlePasswordChange}
                                        className="w-full pl-12 pr-12 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:outline-none transition-all"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* New Password */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        รหัสผ่านใหม่
                                    </label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type={showNewPassword ? 'text' : 'password'}
                                            name="newPassword"
                                            value={passwordData.newPassword}
                                            onChange={handlePasswordChange}
                                            className="w-full pl-12 pr-12 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:outline-none transition-all"
                                            placeholder="อย่างน้อย 8 ตัวอักษร"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        ยืนยันรหัสผ่านใหม่
                                    </label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type={showNewPassword ? 'text' : 'password'}
                                            name="confirmPassword"
                                            value={passwordData.confirmPassword}
                                            onChange={handlePasswordChange}
                                            className="w-full pl-12 pr-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:outline-none transition-all"
                                            placeholder="กรอกรหัสผ่านอีกครั้ง"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4">
                                <button
                                    type="submit"
                                    disabled={saving || !passwordData.currentPassword || !passwordData.newPassword}
                                    className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-white font-semibold rounded-xl hover:bg-gray-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {saving ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <>
                                            <Lock className="w-5 h-5" />
                                            <span>เปลี่ยนรหัสผ่าน</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TeacherProfile
