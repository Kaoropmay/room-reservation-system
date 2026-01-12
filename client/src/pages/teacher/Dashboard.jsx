import { useState, useEffect } from 'react'
import { CalendarDays, Clock, CheckCircle, XCircle, AlertCircle, Building, BookOpen, FlaskConical, Users, Loader2 } from 'lucide-react'
import { bookingsApi } from '../../services/api'

const TeacherDashboard = () => {
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0
    })
    const [roomTypeStats, setRoomTypeStats] = useState({
        lecture: 0,
        lab: 0,
        meeting: 0
    })

    useEffect(() => {
        fetchBookings()
    }, [])

    const fetchBookings = async () => {
        setLoading(true)
        try {
            const data = await bookingsApi.getMyBookings()
            setBookings(data)

            // Calculate stats
            setStats({
                total: data.length,
                pending: data.filter(b => b.status === 'pending').length,
                approved: data.filter(b => b.status === 'approved').length,
                rejected: data.filter(b => b.status === 'rejected' || b.status === 'cancelled').length
            })

            // Calculate room type stats
            setRoomTypeStats({
                lecture: data.filter(b => b.room_type === 'lecture').length,
                lab: data.filter(b => b.room_type === 'lab').length,
                meeting: data.filter(b => b.room_type === 'meeting').length
            })
        } catch (error) {
            console.error('Failed to fetch bookings:', error)
            setBookings([])
        }
        setLoading(false)
    }

    const statsData = [
        { label: 'การจองทั้งหมด', value: stats.total, icon: CalendarDays, color: 'primary' },
        { label: 'รออนุมัติ', value: stats.pending, icon: Clock, color: 'warning' },
        { label: 'อนุมัติแล้ว', value: stats.approved, icon: CheckCircle, color: 'success' },
        { label: 'ถูกปฏิเสธ', value: stats.rejected, icon: XCircle, color: 'danger' },
    ]

    const roomTypeStatsData = [
        { type: 'ห้องเรียน', count: roomTypeStats.lecture, icon: BookOpen, color: 'bg-blue-500' },
        { type: 'ห้อง Lab', count: roomTypeStats.lab, icon: FlaskConical, color: 'bg-purple-500' },
        { type: 'ห้องประชุม', count: roomTypeStats.meeting, icon: Users, color: 'bg-teal-500' },
    ]

    const recentBookings = bookings.slice(0, 5).map(b => ({
        id: b.id,
        room: b.room_name || 'ห้อง',
        type: b.room_type || 'meeting',
        date: new Date(b.booking_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }),
        time: `${b.start_time?.slice(0, 5) || b.start_time} - ${b.end_time?.slice(0, 5) || b.end_time}`,
        status: b.status
    }))

    const upcomingBookings = bookings
        .filter(b => new Date(b.booking_date) >= new Date() && b.status === 'approved')
        .slice(0, 3)
        .map(b => ({
            id: b.id,
            room: b.room_name || 'ห้อง',
            date: new Date(b.booking_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }),
            time: `${b.start_time?.slice(0, 5) || b.start_time} - ${b.end_time?.slice(0, 5) || b.end_time}`,
            building: b.building || '',
            type: b.room_type || 'meeting'
        }))

    const getStatusBadge = (status) => {
        const styles = {
            pending: 'bg-amber-100 text-amber-700',
            approved: 'bg-emerald-100 text-emerald-700',
            rejected: 'bg-red-100 text-red-700',
            cancelled: 'bg-gray-100 text-gray-700'
        }
        const labels = {
            pending: 'รออนุมัติ',
            approved: 'อนุมัติแล้ว',
            rejected: 'ถูกปฏิเสธ',
            cancelled: 'ยกเลิก'
        }
        return (
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${styles[status] || styles.pending}`}>
                {status === 'pending' && <AlertCircle className="w-3 h-3" />}
                {status === 'approved' && <CheckCircle className="w-3 h-3" />}
                {(status === 'rejected' || status === 'cancelled') && <XCircle className="w-3 h-3" />}
                {labels[status] || status}
            </span>
        )
    }

    const getRoomTypeBadge = (type) => {
        const styles = {
            lecture: 'bg-blue-100 text-blue-700',
            lab: 'bg-purple-100 text-purple-700',
            meeting: 'bg-teal-100 text-teal-700'
        }
        const labels = {
            lecture: 'ห้องเรียน',
            lab: 'ห้อง Lab',
            meeting: 'ห้องประชุม'
        }
        return (
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[type] || 'bg-gray-100 text-gray-700'}`}>
                {labels[type] || type}
            </span>
        )
    }

    const getIconBg = (color) => {
        const colors = {
            primary: 'bg-primary-100 text-primary-600',
            warning: 'bg-amber-100 text-amber-600',
            success: 'bg-emerald-100 text-emerald-600',
            danger: 'bg-red-100 text-red-600'
        }
        return colors[color]
    }

    const getTypeIcon = (type) => {
        switch (type) {
            case 'lecture': return <BookOpen className="w-5 h-5 text-white" />
            case 'lab': return <FlaskConical className="w-5 h-5 text-white" />
            case 'meeting': return <Users className="w-5 h-5 text-white" />
            default: return <Building className="w-5 h-5 text-white" />
        }
    }

    const getTypeBgColor = (type) => {
        switch (type) {
            case 'lecture': return 'bg-blue-500'
            case 'lab': return 'bg-purple-500'
            case 'meeting': return 'bg-teal-500'
            default: return 'bg-gray-500'
        }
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
                <h1 className="text-2xl font-bold text-gray-800">แดชบอร์ด</h1>
                <p className="text-gray-500 mt-1">ยินดีต้อนรับ! นี่คือภาพรวมการจองห้องของคุณ</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statsData.map((stat, index) => (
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

            {/* Room Type Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {roomTypeStatsData.map((stat, index) => (
                    <div key={index} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className={`w-14 h-14 ${stat.color} rounded-xl flex items-center justify-center`}>
                            <stat.icon className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold text-gray-800">{stat.count}</h3>
                            <p className="text-gray-500">{stat.type}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Bookings */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="text-lg font-semibold text-gray-800">การจองล่าสุด</h2>
                    </div>
                    <div className="p-6">
                        {recentBookings.length === 0 ? (
                            <p className="text-center text-gray-500 py-8">ยังไม่มีการจอง</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-100">
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">ห้อง</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">ประเภท</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">วันที่</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">เวลา</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">สถานะ</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentBookings.map((booking) => (
                                            <tr key={booking.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                                <td className="py-4 px-4">
                                                    <span className="font-medium text-gray-800">{booking.room}</span>
                                                </td>
                                                <td className="py-4 px-4">{getRoomTypeBadge(booking.type)}</td>
                                                <td className="py-4 px-4 text-gray-600">{booking.date}</td>
                                                <td className="py-4 px-4 text-gray-600">{booking.time}</td>
                                                <td className="py-4 px-4">{getStatusBadge(booking.status)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Upcoming Schedule */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="text-lg font-semibold text-gray-800">กำหนดการใกล้ถึง</h2>
                    </div>
                    <div className="p-4 space-y-4">
                        {upcomingBookings.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                <CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                <p>ไม่มีกำหนดการที่ใกล้จะถึง</p>
                            </div>
                        ) : (
                            upcomingBookings.map((booking) => (
                                <div
                                    key={booking.id}
                                    className="p-4 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100/50 border border-gray-100"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className={`w-10 h-10 ${getTypeBgColor(booking.type)} rounded-lg flex items-center justify-center flex-shrink-0`}>
                                            {getTypeIcon(booking.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-semibold text-gray-800 truncate">{booking.room}</h4>
                                            <p className="text-sm text-gray-500 mt-0.5">{booking.building}</p>
                                            <div className="flex items-center gap-3 mt-2 text-sm">
                                                <span className="flex items-center gap-1 text-primary-600">
                                                    <CalendarDays className="w-4 h-4" />
                                                    {booking.date}
                                                </span>
                                                <span className="flex items-center gap-1 text-gray-500">
                                                    <Clock className="w-4 h-4" />
                                                    {booking.time}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TeacherDashboard
