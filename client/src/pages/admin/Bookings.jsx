import { useState, useEffect } from 'react'
import {
    Search, Filter, ChevronDown, CheckCircle, XCircle, AlertCircle,
    Calendar, Clock, Building, User, Eye, X, Loader2
} from 'lucide-react'
import { bookingsApi } from '../../services/api'
import Swal from 'sweetalert2'

const AdminBookings = () => {
    const [filter, setFilter] = useState('pending')
    const [searchQuery, setSearchQuery] = useState('')
    const [showFilterMenu, setShowFilterMenu] = useState(false)
    const [selectedBooking, setSelectedBooking] = useState(null)
    const [showModal, setShowModal] = useState(false)
    const [rejectReason, setRejectReason] = useState('')
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)

    // Fetch bookings from API
    useEffect(() => {
        fetchBookings()
    }, [])

    const fetchBookings = async () => {
        setLoading(true)
        try {
            const data = await bookingsApi.getAll()
            // Map API data to component format
            const mappedBookings = data.map(b => ({
                id: b.id,
                user: { name: b.user_name, email: b.user_email, role: b.user_role },
                room: b.room_name,
                type: b.room_type,
                building: b.building,
                date: new Date(b.booking_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }),
                time: `${b.start_time?.slice(0, 5) || b.start_time} - ${b.end_time?.slice(0, 5) || b.end_time}`,
                purpose: b.purpose,
                status: b.status,
                rejectReason: b.rejection_reason,
                createdAt: new Date(b.created_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
            }))
            setBookings(mappedBookings)
        } catch (error) {
            console.error('Failed to fetch bookings:', error)
            setBookings([])
        }
        setLoading(false)
    }

    const filteredBookings = bookings
        .filter(b => filter === 'all' || b.status === filter)
        .filter(b =>
            searchQuery === '' ||
            b.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.room.toLowerCase().includes(searchQuery.toLowerCase())
        )

    const getStatusConfig = (status) => {
        const config = {
            pending: { label: 'รออนุมัติ', icon: AlertCircle, bgColor: 'bg-amber-100', textColor: 'text-amber-700' },
            approved: { label: 'อนุมัติแล้ว', icon: CheckCircle, bgColor: 'bg-emerald-100', textColor: 'text-emerald-700' },
            rejected: { label: 'ถูกปฏิเสธ', icon: XCircle, bgColor: 'bg-red-100', textColor: 'text-red-700' },
            cancelled: { label: 'ยกเลิก', icon: XCircle, bgColor: 'bg-gray-100', textColor: 'text-gray-700' }
        }
        return config[status] || config.pending
    }

    const getRoleBadge = (role) => {
        const styles = { student: 'bg-blue-100 text-blue-700', teacher: 'bg-emerald-100 text-emerald-700', admin: 'bg-purple-100 text-purple-700' }
        const labels = { student: 'นักศึกษา', teacher: 'อาจารย์', admin: 'ผู้ดูแล' }
        return (
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[role] || 'bg-gray-100 text-gray-700'}`}>
                {labels[role] || role}
            </span>
        )
    }

    const handleApprove = async (booking) => {
        const result = await Swal.fire({
            title: 'ยืนยันการอนุมัติ?',
            text: `ต้องการอนุมัติการจอง "${booking.room}" หรือไม่?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'อนุมัติ',
            cancelButtonText: 'ยกเลิก'
        })
        if (result.isConfirmed) {
            try {
                await bookingsApi.approve(booking.id)
                Swal.fire({ icon: 'success', title: 'อนุมัติแล้ว!', text: 'อนุมัติการจองเรียบร้อยแล้ว', confirmButtonColor: '#8b5cf6' })
                fetchBookings()
            } catch (error) {
                Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message, confirmButtonColor: '#8b5cf6' })
            }
        }
    }

    const handleReject = (booking) => {
        setSelectedBooking(booking)
        setShowModal(true)
    }

    const confirmReject = async () => {
        if (!rejectReason.trim()) {
            Swal.fire({ icon: 'warning', title: 'กรุณาระบุเหตุผล', text: 'กรุณาระบุเหตุผลในการปฏิเสธ', confirmButtonColor: '#8b5cf6' })
            return
        }
        try {
            await bookingsApi.reject(selectedBooking.id, rejectReason)
            Swal.fire({ icon: 'success', title: 'ปฏิเสธแล้ว!', text: `ปฏิเสธการจอง "${selectedBooking.room}" เรียบร้อยแล้ว`, confirmButtonColor: '#8b5cf6' })
            setShowModal(false)
            setSelectedBooking(null)
            setRejectReason('')
            fetchBookings()
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message, confirmButtonColor: '#8b5cf6' })
        }
    }

    const filterCounts = {
        all: bookings.length,
        pending: bookings.filter(b => b.status === 'pending').length,
        approved: bookings.filter(b => b.status === 'approved').length,
        rejected: bookings.filter(b => b.status === 'rejected').length,
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">จัดการคำขอจอง</h1>
                <p className="text-gray-500 mt-1">อนุมัติหรือปฏิเสธคำขอจองห้องจากผู้ใช้</p>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
                {[
                    { value: 'pending', label: 'รออนุมัติ', color: 'amber' },
                    { value: 'approved', label: 'อนุมัติแล้ว', color: 'emerald' },
                    { value: 'rejected', label: 'ถูกปฏิเสธ', color: 'red' },
                    { value: 'all', label: 'ทั้งหมด', color: 'gray' },
                ].map((tab) => (
                    <button
                        key={tab.value}
                        onClick={() => setFilter(tab.value)}
                        className={`
              flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all
              ${filter === tab.value
                                ? tab.color === 'amber' ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30'
                                    : tab.color === 'emerald' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                                        : tab.color === 'red' ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                                            : 'bg-gray-700 text-white shadow-lg'
                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                            }
            `}
                    >
                        {tab.label}
                        <span className={`
              px-2 py-0.5 rounded-full text-xs font-semibold
              ${filter === tab.value ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'}
            `}>
                            {filterCounts[tab.value]}
                        </span>
                    </button>
                ))}
            </div>

            {/* Search */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="ค้นหาชื่อผู้ขอหรือห้อง..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition-all"
                    />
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
                            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all"
                        >
                            <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                                {/* User & Room Info */}
                                <div className="flex-1">
                                    <div className="flex items-start justify-between flex-wrap gap-3">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="text-lg font-semibold text-gray-800">{booking.room}</h3>
                                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusConfig.bgColor} ${statusConfig.textColor}`}>
                                                    {statusConfig.label}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <User className="w-4 h-4" />
                                                <span>{booking.user.name}</span>
                                                {getRoleBadge(booking.user.role)}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <Building className="w-4 h-4" />
                                            {booking.building}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {booking.date}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            {booking.time}
                                        </span>
                                    </div>

                                    <p className="mt-3 text-gray-600">
                                        <span className="font-medium">วัตถุประสงค์:</span> {booking.purpose}
                                    </p>

                                    {booking.status === 'rejected' && booking.rejectReason && (
                                        <div className="mt-3 p-3 bg-red-50 rounded-lg border border-red-100">
                                            <p className="text-sm text-red-700">
                                                <span className="font-medium">เหตุผลที่ปฏิเสธ:</span> {booking.rejectReason}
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
                                            onClick={() => handleApprove(booking)}
                                            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/30"
                                        >
                                            <CheckCircle className="w-4 h-4" />
                                            อนุมัติ
                                        </button>
                                        <button
                                            onClick={() => handleReject(booking)}
                                            className="flex items-center gap-2 px-5 py-2.5 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors shadow-lg shadow-red-500/30"
                                        >
                                            <XCircle className="w-4 h-4" />
                                            ปฏิเสธ
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}

                {filteredBookings.length === 0 && (
                    <div className="bg-white rounded-2xl p-12 text-center">
                        <AlertCircle className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">ไม่พบคำขอจอง</h3>
                        <p className="text-gray-500">ไม่มีคำขอจองตามเงื่อนไขที่เลือก</p>
                    </div>
                )}
            </div>}

            {/* Reject Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md animate-scale-in">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-800">ปฏิเสธคำขอจอง</h3>
                            <button
                                onClick={() => {
                                    setShowModal(false)
                                    setRejectReason('')
                                }}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-gray-600 mb-4">
                                กรุณาระบุเหตุผลในการปฏิเสธคำขอจอง <strong>{selectedBooking?.room}</strong>
                            </p>
                            <textarea
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                rows={4}
                                className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-red-400 focus:bg-white transition-all"
                                placeholder="เช่น ห้องถูกจองสำหรับกิจกรรมอื่นแล้ว..."
                            />
                        </div>
                        <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowModal(false)
                                    setRejectReason('')
                                }}
                                className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={confirmReject}
                                className="px-5 py-2.5 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors"
                            >
                                ยืนยันปฏิเสธ
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminBookings
