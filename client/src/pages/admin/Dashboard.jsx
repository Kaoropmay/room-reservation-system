import { useState, useEffect } from 'react'
import {
    CalendarDays, Clock, CheckCircle, XCircle,
    Building, Users, DoorOpen, BookOpen, FlaskConical, Loader2
} from 'lucide-react'
import { bookingsApi, roomsApi, usersApi } from '../../services/api'
import Swal from 'sweetalert2'

const AdminDashboard = () => {
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0
    })
    const [roomStats, setRoomStats] = useState([
        { type: 'ห้องเรียน', total: 0, available: 0, icon: BookOpen, color: 'bg-blue-500' },
        { type: 'ห้อง Lab', total: 0, available: 0, icon: FlaskConical, color: 'bg-purple-500' },
        { type: 'ห้องประชุม', total: 0, available: 0, icon: Users, color: 'bg-teal-500' },
    ])
    const [userStats, setUserStats] = useState([
        { type: 'นักศึกษา', count: 0, color: 'bg-blue-500' },
        { type: 'อาจารย์', count: 0, color: 'bg-emerald-500' },
        { type: 'ผู้ดูแล', count: 0, color: 'bg-purple-500' },
    ])
    const [pendingBookings, setPendingBookings] = useState([])

    useEffect(() => {
        fetchDashboardData()
    }, [])

    const fetchDashboardData = async () => {
        setLoading(true)
        try {
            // Fetch all bookings
            const bookings = await bookingsApi.getAll()
            setStats({
                total: bookings.length,
                pending: bookings.filter(b => b.status === 'pending').length,
                approved: bookings.filter(b => b.status === 'approved').length,
                rejected: bookings.filter(b => b.status === 'rejected' || b.status === 'cancelled').length
            })
            setPendingBookings(bookings.filter(b => b.status === 'pending').slice(0, 4))

            // Fetch rooms
            const rooms = await roomsApi.getAll(null, true)
            setRoomStats([
                { type: 'ห้องเรียน', total: rooms.filter(r => r.type === 'lecture').length, available: rooms.filter(r => r.type === 'lecture' && r.is_active).length, icon: BookOpen, color: 'bg-blue-500' },
                { type: 'ห้อง Lab', total: rooms.filter(r => r.type === 'lab').length, available: rooms.filter(r => r.type === 'lab' && r.is_active).length, icon: FlaskConical, color: 'bg-purple-500' },
                { type: 'ห้องประชุม', total: rooms.filter(r => r.type === 'meeting').length, available: rooms.filter(r => r.type === 'meeting' && r.is_active).length, icon: Users, color: 'bg-teal-500' },
            ])

            // Fetch users
            try {
                const users = await usersApi.getAll()
                setUserStats([
                    { type: 'นักศึกษา', count: users.filter(u => u.role === 'student').length, color: 'bg-blue-500' },
                    { type: 'อาจารย์', count: users.filter(u => u.role === 'teacher').length, color: 'bg-emerald-500' },
                    { type: 'ผู้ดูแล', count: users.filter(u => u.role === 'admin').length, color: 'bg-purple-500' },
                ])
            } catch (e) {
                console.log('Users API not available')
            }
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error)
        }
        setLoading(false)
    }

    const handleApprove = async (id) => {
        try {
            await bookingsApi.updateStatus(id, 'approved')
            Swal.fire({ icon: 'success', title: 'อนุมัติแล้ว!', confirmButtonColor: '#8b5cf6', timer: 1500, showConfirmButton: false })
            fetchDashboardData()
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message, confirmButtonColor: '#8b5cf6' })
        }
    }

    const handleReject = async (id) => {
        try {
            await bookingsApi.updateStatus(id, 'rejected')
            Swal.fire({ icon: 'success', title: 'ปฏิเสธแล้ว!', confirmButtonColor: '#8b5cf6', timer: 1500, showConfirmButton: false })
            fetchDashboardData()
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message, confirmButtonColor: '#8b5cf6' })
        }
    }

    const overviewStats = [
        { label: 'การจองทั้งหมด', value: stats.total, icon: CalendarDays, color: 'primary' },
        { label: 'รออนุมัติ', value: stats.pending, icon: Clock, color: 'warning' },
        { label: 'อนุมัติแล้ว', value: stats.approved, icon: CheckCircle, color: 'success' },
        { label: 'ถูกปฏิเสธ', value: stats.rejected, icon: XCircle, color: 'danger' },
    ]

    const getIconBg = (color) => {
        const colors = {
            primary: 'bg-primary-100 text-primary-600',
            warning: 'bg-amber-100 text-amber-600',
            success: 'bg-emerald-100 text-emerald-600',
            danger: 'bg-red-100 text-red-600'
        }
        return colors[color]
    }

    const getRoleBadge = (role) => {
        const styles = {
            student: 'bg-blue-100 text-blue-700',
            teacher: 'bg-emerald-100 text-emerald-700',
            admin: 'bg-purple-100 text-purple-700'
        }
        const labels = {
            student: 'นักศึกษา',
            teacher: 'อาจารย์',
            admin: 'ผู้ดูแล'
        }
        return (
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[role] || 'bg-gray-100 text-gray-700'}`}>
                {labels[role] || role}
            </span>
        )
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                <span className="ml-3 text-gray-500">กำลังโหลดข้อมูล...</span>
            </div>
        )
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">แดชบอร์ดผู้ดูแลระบบ</h1>
                <p className="text-gray-500 mt-1">ภาพรวมระบบจองห้องและสถิติการใช้งาน</p>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {overviewStats.map((stat, index) => (
                    <div
                        key={index}
                        className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100"
                    >
                        <div className="flex items-start justify-between">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getIconBg(stat.color)}`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <h3 className="text-3xl font-bold text-gray-800">{stat.value}</h3>
                            <p className="text-gray-500 text-sm mt-1">{stat.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Room & User Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Room Stats */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-gray-800">สถิติห้อง</h2>
                        <DoorOpen className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="space-y-4">
                        {roomStats.map((room, index) => (
                            <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                                <div className={`w-12 h-12 ${room.color} rounded-xl flex items-center justify-center`}>
                                    <room.icon className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-semibold text-gray-800">{room.type}</h4>
                                    <p className="text-sm text-gray-500">ทั้งหมด {room.total} ห้อง</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-gray-800">{room.available}</p>
                                    <p className="text-xs text-emerald-600">พร้อมใช้</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* User Stats */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-gray-800">ผู้ใช้ในระบบ</h2>
                        <Users className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="flex items-center justify-center gap-8 py-8">
                        {userStats.map((user, index) => (
                            <div key={index} className="text-center">
                                <div className={`w-20 h-20 ${user.color} rounded-2xl flex items-center justify-center mx-auto mb-3`}>
                                    <span className="text-2xl font-bold text-white">{user.count}</span>
                                </div>
                                <p className="font-medium text-gray-700">{user.type}</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-500">ผู้ใช้ทั้งหมด</span>
                            <span className="text-2xl font-bold text-gray-800">{userStats.reduce((a, b) => a + b.count, 0)}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pending Bookings */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">คำขอรออนุมัติ</h2>
                        <p className="text-sm text-gray-500 mt-1">{pendingBookings.length} รายการรอดำเนินการ</p>
                    </div>
                    <a href="/admin/bookings" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                        ดูทั้งหมด →
                    </a>
                </div>
                <div className="p-6">
                    {pendingBookings.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">ไม่มีคำขอรออนุมัติ</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">ผู้ขอ</th>
                                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">ห้อง</th>
                                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">วันที่</th>
                                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">การดำเนินการ</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pendingBookings.map((booking) => (
                                        <tr key={booking.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                            <td className="py-4 px-4">
                                                <div>
                                                    <span className="font-medium text-gray-800">{booking.user_name || 'ผู้ใช้'}</span>
                                                    <div className="mt-1">{getRoleBadge(booking.user_role)}</div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-gray-600">{booking.room_name || 'ห้อง'}</td>
                                            <td className="py-4 px-4">
                                                <div className="text-gray-800">
                                                    {new Date(booking.booking_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {booking.start_time?.slice(0, 5)} - {booking.end_time?.slice(0, 5)}
                                                </div>
                                            </td>
                                            <td className="py-4 px-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleApprove(booking.id)}
                                                        className="px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium hover:bg-emerald-200 transition-colors"
                                                    >
                                                        อนุมัติ
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(booking.id)}
                                                        className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
                                                    >
                                                        ปฏิเสธ
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default AdminDashboard
