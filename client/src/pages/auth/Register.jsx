import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Building2, Mail, Lock, Eye, EyeOff, User, Phone, ArrowRight } from 'lucide-react'
import { authApi } from '../../services/api'
import Swal from 'sweetalert2'

const Register = () => {
    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        role: 'student'
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
        setError('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (formData.password !== formData.confirmPassword) {
            setError('รหัสผ่านไม่ตรงกัน')
            return
        }
        if (formData.password.length < 8) {
            setError('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร')
            return
        }

        setLoading(true)
        setError('')

        try {
            await authApi.register({
                name: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                role: formData.role
            })
            await Swal.fire({
                icon: 'success',
                title: 'สมัครสำเร็จ!',
                text: 'สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ',
                confirmButtonColor: '#8b5cf6'
            })
            navigate('/auth/login')
        } catch (err) {
            setLoading(false)
            if (err.message) {
                if (err.message.includes('already registered') || err.message.includes('already exists')) {
                    setError('อีเมลนี้ถูกใช้งานแล้ว')
                } else {
                    setError(err.message)
                }
            } else {
                setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
            }
        }
        setLoading(false)
    }

    return (
        <div className="animate-fade-in">
            {/* Logo for Mobile */}
            <div className="lg:hidden flex justify-center mb-8">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30">
                        <Building2 className="w-7 h-7 text-white" />
                    </div>
                    <span className="text-2xl font-bold">
                        <span className="text-gray-800">Room</span>
                        <span className="text-primary-600">Book</span>
                    </span>
                </div>
            </div>

            {/* Header */}
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-2">สร้างบัญชีใหม่</h2>
                <p className="text-gray-500">ลงทะเบียนเพื่อเริ่มใช้งานระบบจองห้อง</p>
            </div>

            {/* Form Card */}
            <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 p-8">
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Error Message */}
                    {error && (
                        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
                            {error}
                        </div>
                    )}

                    {/* Role Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            ประเภทผู้ใช้
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { value: 'student', label: 'นักศึกษา', desc: 'จองห้องประชุม' },
                                { value: 'teacher', label: 'อาจารย์', desc: 'จองทุกประเภทห้อง' }
                            ].map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role: option.value })}
                                    className={`
                    py-4 px-4 rounded-xl text-left transition-all duration-200 border-2
                    ${formData.role === option.value
                                            ? 'bg-primary-50 border-primary-500'
                                            : 'bg-gray-50 border-transparent hover:bg-gray-100'
                                        }
                  `}
                                >
                                    <p className={`font-semibold ${formData.role === option.value ? 'text-primary-700' : 'text-gray-700'}`}>
                                        {option.label}
                                    </p>
                                    <p className={`text-xs mt-0.5 ${formData.role === option.value ? 'text-primary-600' : 'text-gray-500'}`}>
                                        {option.desc}
                                    </p>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Full Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            ชื่อ-นามสกุล
                        </label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                placeholder="กรอกชื่อ-นามสกุล"
                                required
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            อีเมล
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                placeholder="your@email.com"
                                required
                            />
                        </div>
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
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                placeholder="08x-xxx-xxxx"
                                required
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            รหัสผ่าน
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                placeholder="อย่างน้อย 8 ตัวอักษร"
                                required
                                minLength={8}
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

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            ยืนยันรหัสผ่าน
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                placeholder="กรอกรหัสผ่านอีกครั้ง"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Terms */}
                    <div className="flex items-start gap-3">
                        <input
                            type="checkbox"
                            required
                            className="w-4 h-4 mt-1 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-600">
                            ฉันยอมรับ{' '}
                            <a href="#" className="text-primary-600 hover:underline">ข้อกำหนดการใช้งาน</a>
                            {' '}และ{' '}
                            <a href="#" className="text-primary-600 hover:underline">นโยบายความเป็นส่วนตัว</a>
                        </span>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <span>สมัครสมาชิก</span>
                                <ArrowRight className="w-5 h-5" />
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* Login Link */}
            <p className="text-center mt-6 text-gray-600">
                มีบัญชีอยู่แล้ว?{' '}
                <Link to="/auth/login" className="font-semibold text-primary-600 hover:text-primary-700">
                    เข้าสู่ระบบ
                </Link>
            </p>
        </div>
    )
}

export default Register
