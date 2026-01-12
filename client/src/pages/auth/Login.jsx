import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Building2, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { authApi } from '../../services/api'

const Login = () => {
    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)
    const [formData, setFormData] = useState({
        email: '',
        password: '',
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
        setLoading(true)
        setError('')

        try {
            const response = await authApi.login(formData.email, formData.password)
            const userRole = response.user.role
            setLoading(false)
            navigate(`/${userRole}`)
        } catch (err) {
            setLoading(false)
            if (err.message) {
                if (err.message.includes('Invalid credentials') || err.message.includes('User not found')) {
                    setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง')
                } else if (err.message.includes('fetch') || err.message.includes('network')) {
                    setError('ไม่สามารถเชื่อมต่อ server ได้')
                } else {
                    setError(err.message)
                }
            } else {
                setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
            }
        }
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
                <h2 className="text-3xl font-bold text-gray-800 mb-2">ยินดีต้อนรับกลับ</h2>
                <p className="text-gray-500">เข้าสู่ระบบเพื่อจัดการการจองห้องของคุณ</p>
            </div>

            {/* Form Card */}
            <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 p-8">
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Role Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            ประเภทผู้ใช้
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { value: 'student', label: 'นักศึกษา', color: 'blue' },
                                { value: 'teacher', label: 'อาจารย์', color: 'emerald' },
                                { value: 'admin', label: 'ผู้ดูแล', color: 'purple' }
                            ].map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role: option.value })}
                                    className={`
                    py-3 px-4 rounded-xl text-sm font-medium transition-all duration-200 border-2
                    ${formData.role === option.value
                                            ? `bg-${option.color}-50 border-${option.color}-500 text-${option.color}-700`
                                            : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'
                                        }
                  `}
                                    style={{
                                        backgroundColor: formData.role === option.value
                                            ? option.color === 'blue' ? '#eff6ff'
                                                : option.color === 'emerald' ? '#ecfdf5'
                                                    : '#faf5ff'
                                            : undefined,
                                        borderColor: formData.role === option.value
                                            ? option.color === 'blue' ? '#3b82f6'
                                                : option.color === 'emerald' ? '#10b981'
                                                    : '#a855f7'
                                            : 'transparent',
                                        color: formData.role === option.value
                                            ? option.color === 'blue' ? '#1d4ed8'
                                                : option.color === 'emerald' ? '#047857'
                                                    : '#7e22ce'
                                            : undefined
                                    }}
                                >
                                    {option.label}
                                </button>
                            ))}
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

                    {/* Remember & Forgot */}
                    <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                            <span className="text-sm text-gray-600">จดจำฉัน</span>
                        </label>
                        <a href="#" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                            ลืมรหัสผ่าน?
                        </a>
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
                                <span>เข้าสู่ระบบ</span>
                                <ArrowRight className="w-5 h-5" />
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* Register Link */}
            <p className="text-center mt-6 text-gray-600">
                ยังไม่มีบัญชี?{' '}
                <Link to="/auth/register" className="font-semibold text-primary-600 hover:text-primary-700">
                    สมัครสมาชิก
                </Link>
            </p>
        </div>
    )
}

export default Login
