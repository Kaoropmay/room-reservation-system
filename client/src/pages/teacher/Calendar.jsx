import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Plus, Loader2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { bookingsApi } from '../../services/api'

const TeacherCalendar = () => {
    const navigate = useNavigate()
    const [currentDate, setCurrentDate] = useState(new Date())
    const [viewMode, setViewMode] = useState('month')
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)

    // Fetch bookings from API
    useEffect(() => {
        fetchBookings()
    }, [currentDate])

    const fetchBookings = async () => {
        setLoading(true)
        try {
            const data = await bookingsApi.getMyBookings()
            setEvents(data.map(booking => ({
                id: booking.id,
                title: booking.room_name || 'ห้อง',
                date: new Date(booking.booking_date),
                time: `${booking.start_time?.slice(0, 5) || booking.start_time}-${booking.end_time?.slice(0, 5) || booking.end_time}`,
                status: booking.status,
                purpose: booking.purpose,
                roomType: booking.room_type
            })))
        } catch (error) {
            console.error('Failed to fetch bookings:', error)
            setEvents([])
        }
        setLoading(false)
    }

    const months = [
        'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
        'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ]

    const weekDays = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']

    const getDaysInMonth = (date) => {
        const year = date.getFullYear()
        const month = date.getMonth()
        const firstDay = new Date(year, month, 1)
        const lastDay = new Date(year, month + 1, 0)
        const daysInMonth = lastDay.getDate()
        const startingDay = firstDay.getDay()

        const days = []

        // Previous month days
        const prevMonthLastDay = new Date(year, month, 0).getDate()
        for (let i = startingDay - 1; i >= 0; i--) {
            days.push({
                day: prevMonthLastDay - i,
                currentMonth: false,
                date: new Date(year, month - 1, prevMonthLastDay - i)
            })
        }

        // Current month days
        for (let i = 1; i <= daysInMonth; i++) {
            days.push({
                day: i,
                currentMonth: true,
                date: new Date(year, month, i)
            })
        }

        // Next month days
        const remainingDays = 42 - days.length
        for (let i = 1; i <= remainingDays; i++) {
            days.push({
                day: i,
                currentMonth: false,
                date: new Date(year, month + 1, i)
            })
        }

        return days
    }

    const getEventsForDate = (date) => {
        return events.filter(event =>
            event.date.getDate() === date.getDate() &&
            event.date.getMonth() === date.getMonth() &&
            event.date.getFullYear() === date.getFullYear()
        )
    }

    const isToday = (date) => {
        const today = new Date()
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear()
    }

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
    }

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
    }

    const goToToday = () => {
        setCurrentDate(new Date())
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved': return 'bg-emerald-500'
            case 'pending': return 'bg-amber-500'
            case 'rejected':
            case 'cancelled': return 'bg-red-500'
            default: return 'bg-gray-500'
        }
    }

    const getStatusLabel = (status) => {
        switch (status) {
            case 'approved': return 'อนุมัติ'
            case 'pending': return 'รออนุมัติ'
            case 'rejected': return 'ปฏิเสธ'
            case 'cancelled': return 'ยกเลิก'
            default: return status
        }
    }

    const days = getDaysInMonth(currentDate)

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">ปฏิทิน</h1>
                    <p className="text-gray-500 mt-1">ดูตารางการจองห้องเรียน/ห้อง Lab/ห้องประชุมของคุณ</p>
                </div>
                <button
                    onClick={() => navigate('/teacher/booking')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium rounded-xl shadow-lg shadow-primary-500/30 hover:shadow-xl transition-all"
                >
                    <Plus className="w-5 h-5" />
                    จองห้องใหม่
                </button>
            </div>

            {/* Calendar Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Calendar Header */}
                <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={prevMonth}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5 text-gray-600" />
                            </button>
                            <button
                                onClick={nextMonth}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <ChevronRight className="w-5 h-5 text-gray-600" />
                            </button>
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800">
                            {months[currentDate.getMonth()]} {currentDate.getFullYear() + 543}
                        </h2>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={goToToday}
                            className="px-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
                        >
                            วันนี้
                        </button>
                        <button
                            onClick={fetchBookings}
                            disabled={loading}
                            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'รีเฟรช'}
                        </button>
                        <div className="flex bg-gray-100 rounded-lg p-1">
                            <button
                                onClick={() => setViewMode('month')}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${viewMode === 'month' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'}`}
                            >
                                เดือน
                            </button>
                            <button
                                onClick={() => setViewMode('week')}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${viewMode === 'week' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'}`}
                            >
                                สัปดาห์
                            </button>
                        </div>
                    </div>
                </div>

                {/* Legend */}
                <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex flex-wrap gap-6 text-sm">
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                        <span className="text-gray-600">อนุมัติแล้ว</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                        <span className="text-gray-600">รออนุมัติ</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-red-500"></span>
                        <span className="text-gray-600">ถูกปฏิเสธ/ยกเลิก</span>
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                        <span className="ml-3 text-gray-500">กำลังโหลดข้อมูล...</span>
                    </div>
                )}

                {/* Calendar Grid */}
                {!loading && (
                    <div className="p-4">
                        {/* Week Days Header */}
                        <div className="grid grid-cols-7 mb-2">
                            {weekDays.map((day, index) => (
                                <div
                                    key={index}
                                    className={`py-3 text-center text-sm font-semibold ${index === 0 ? 'text-red-500' : index === 6 ? 'text-blue-500' : 'text-gray-600'}`}
                                >
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Days Grid */}
                        <div className="grid grid-cols-7 gap-1">
                            {days.map((day, index) => {
                                const dayEvents = getEventsForDate(day.date)
                                const today = isToday(day.date)

                                return (
                                    <div
                                        key={index}
                                        className={`
                                            min-h-[100px] p-2 rounded-xl transition-all cursor-pointer
                                            ${day.currentMonth ? 'bg-white hover:bg-gray-50' : 'bg-gray-50'}
                                            ${today ? 'ring-2 ring-primary-500 ring-offset-2' : ''}
                                        `}
                                    >
                                        <div className={`
                                            w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium
                                            ${today
                                                ? 'bg-primary-500 text-white'
                                                : day.currentMonth
                                                    ? 'text-gray-800'
                                                    : 'text-gray-400'
                                            }
                                        `}>
                                            {day.day}
                                        </div>

                                        {/* Events */}
                                        <div className="mt-1 space-y-1">
                                            {dayEvents.slice(0, 2).map((event) => (
                                                <div
                                                    key={event.id}
                                                    className={`text-xs p-1.5 rounded-md text-white truncate ${getStatusColor(event.status)}`}
                                                    title={`${event.title}: ${event.time}`}
                                                >
                                                    {event.time.split('-')[0]}
                                                </div>
                                            ))}
                                            {dayEvents.length > 2 && (
                                                <div className="text-xs text-gray-500 pl-1">
                                                    +{dayEvents.length - 2} อื่นๆ
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Upcoming Events */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">กำหนดการที่จะถึง</h3>
                {events.filter(e => e.date >= new Date()).length === 0 ? (
                    <p className="text-gray-500 text-center py-4">ไม่มีกำหนดการที่จะถึง</p>
                ) : (
                    <div className="space-y-3">
                        {events.filter(e => e.date >= new Date()).slice(0, 4).map((event) => (
                            <div key={event.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                                <div className={`w-3 h-3 rounded-full ${getStatusColor(event.status)}`}></div>
                                <div className="flex-1">
                                    <p className="font-medium text-gray-800">{event.title}</p>
                                    <p className="text-sm text-gray-500">
                                        {event.date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })} • {event.time}
                                    </p>
                                </div>
                                <span className={`
                                    px-3 py-1 rounded-full text-xs font-medium
                                    ${event.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                                        event.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                            'bg-red-100 text-red-700'}
                                `}>
                                    {getStatusLabel(event.status)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default TeacherCalendar
