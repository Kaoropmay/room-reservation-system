import { useState, useEffect } from 'react'
import {
    CalendarDays, Clock, MapPin, Building,
    CheckCircle, XCircle, AlertCircle, Trash2, Filter,
    ChevronDown, Loader2
} from 'lucide-react'
import { bookingsApi } from '../../services/api'
import Swal from 'sweetalert2'

const StudentMyBookings = () => {
    const [filter, setFilter] = useState('all')
    const [showFilterMenu, setShowFilterMenu] = useState(false)
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchBookings()
    }, [])

    const fetchBookings = async () => {
        setLoading(true)
        try {
            const data = await bookingsApi.getMyBookings()
            const mappedBookings = data.map(b => ({
                id: b.id,
                room: b.room_name,
                building: b.building,
                date: new Date(b.booking_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }),
                time: `${b.start_time?.slice(0, 5) || b.start_time} - ${b.end_time?.slice(0, 5) || b.end_time}`,
                purpose: b.purpose,
                status: b.status,
                reason: b.rejection_reason,
                createdAt: new Date(b.created_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
            }))
            setBookings(mappedBookings)
        } catch (error) {
            console.error('Failed to fetch bookings:', error)
            setBookings([])
        }
        setLoading(false)
    }

    const filteredBookings = filter === 'all'
        ? bookings
        : bookings.filter(b => b.status === filter)

    const getStatusConfig = (status) => {
        const config = {
            pending: { label: 'รออนุมัติ', icon: AlertCircle, bgColor: 'bg-amber-100', textColor: 'text-amber-700', borderColor: 'border-amber-200' },
            approved: { label: 'อนุมัติแล้ว', icon: CheckCircle, bgColor: 'bg-emerald-100', textColor: 'text-emerald-700', borderColor: 'border-emerald-200' },
            rejected: { label: 'ถูกปฏิเสธ', icon: XCircle, bgColor: 'bg-red-100', textColor: 'text-red-700', borderColor: 'border-red-200' },
            cancelled: { label: 'ยกเลิก', icon: XCircle, bgColor: 'bg-gray-100', textColor: 'text-gray-700', borderColor: 'border-gray-200' }
        }
        return config[status] || config.pending
    }

    const handleCancel = async (id) => {
        const result = await Swal.fire({
            title: 'ยืนยันการยกเลิก?',
            text: 'คุณต้องการยกเลิกการจองนี้หรือไม่?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ยกเลิกการจอง',
            cancelButtonText: 'ไม่'
        })
        if (result.isConfirmed) {
            try {
                await bookingsApi.cancel(id)
                Swal.fire({ icon: 'success', title: 'ยกเลิกแล้ว!', text: 'ยกเลิกการจองเรียบร้อยแล้ว', confirmButtonColor: '#8b5cf6' })
                fetchBookings()
            } catch (error) {
                Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message, confirmButtonColor: '#8b5cf6' })
            }
        }
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">การจองของฉัน</h1>
                    <p className="text-gray-500 mt-1">ดูและจัดการการจองห้องประชุมของคุณ</p>
                </div>

                {/* Filter Dropdown */}
                <div className="relative">
                    <button
                        onClick={() => setShowFilterMenu(!showFilterMenu)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                    >
                        <Filter className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-700">
                            {filter === 'all' ? 'ทั้งหมด' :
                                filter === 'pending' ? 'รออนุมัติ' :
                                    filter === 'approved' ? 'อนุมัติแล้ว' : 'ถูกปฏิเสธ'}
                        </span>
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                    </button>

                    {showFilterMenu && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setShowFilterMenu(false)} />
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20">
                                {[
                                    { value: 'all', label: 'ทั้งหมด' },
                                    { value: 'pending', label: 'รออนุมัติ' },
                                    { value: 'approved', label: 'อนุมัติแล้ว' },
                                    { value: 'rejected', label: 'ถูกปฏิเสธ' }
                                ].map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => {
                                            setFilter(option.value)
                                            setShowFilterMenu(false)
                                        }}
                                        className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 ${filter === option.value ? 'text-primary-600 font-medium' : 'text-gray-700'
                                            }`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                        <AlertCircle className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-amber-700">{bookings.filter(b => b.status === 'pending').length}</p>
                        <p className="text-sm text-amber-600">รออนุมัติ</p>
                    </div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <CheckCircle className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-emerald-700">{bookings.filter(b => b.status === 'approved').length}</p>
                        <p className="text-sm text-emerald-600">อนุมัติแล้ว</p>
                    </div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                        <XCircle className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-red-700">{bookings.filter(b => b.status === 'rejected').length}</p>
                        <p className="text-sm text-red-600">ถูกปฏิเสธ</p>
                    </div>
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                    <span className="ml-3 text-gray-500">กำลังโหลดข้อมูล...</span>
                </div>
            )}

            {/* Bookings List */}
            {!loading && <div className="space-y-4">
                {filteredBookings.map((booking) => {
                    const statusConfig = getStatusConfig(booking.status)
                    const StatusIcon = statusConfig.icon

                    return (
                        <div
                            key={booking.id}
                            className={`bg-white rounded-2xl p-6 shadow-sm border-l-4 ${statusConfig.borderColor} hover:shadow-md transition-all`}
                        >
                            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                                {/* Room Info */}
                                <div className="flex-1">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-800">{booking.room}</h3>
                                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                                <span className="flex items-center gap-1">
                                                    <Building className="w-4 h-4" />
                                                    {booking.building}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <CalendarDays className="w-4 h-4" />
                                                    {booking.date}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" />
                                                    {booking.time}
                                                </span>
                                            </div>
                                        </div>
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${statusConfig.bgColor} ${statusConfig.textColor}`}>
                                            <StatusIcon className="w-4 h-4" />
                                            {statusConfig.label}
                                        </span>
                                    </div>

                                    <p className="mt-3 text-gray-600">
                                        <span className="font-medium">วัตถุประสงค์:</span> {booking.purpose}
                                    </p>

                                    {booking.status === 'rejected' && booking.reason && (
                                        <div className="mt-3 p-3 bg-red-50 rounded-lg border border-red-100">
                                            <p className="text-sm text-red-700">
                                                <span className="font-medium">เหตุผล:</span> {booking.reason}
                                            </p>
                                        </div>
                                    )}

                                    <p className="mt-3 text-xs text-gray-400">
                                        ส่งคำขอเมื่อ: {booking.createdAt}
                                    </p>
                                </div>

                                {/* Actions */}
                                {booking.status === 'pending' && (
                                    <div className="flex gap-2 lg:flex-col">
                                        <button
                                            onClick={() => handleCancel(booking.id)}
                                            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                            ยกเลิก
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}

                {filteredBookings.length === 0 && (
                    <div className="bg-white rounded-2xl p-12 text-center">
                        <CalendarDays className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">ไม่พบการจอง</h3>
                        <p className="text-gray-500">ยังไม่มีการจองในหมวดหมู่นี้</p>
                    </div>
                )}
            </div>}
        </div>
    )
}

export default StudentMyBookings
