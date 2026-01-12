import { useState, useEffect } from 'react'
import {
    Building, Users, Monitor, Wifi, Wind, MapPin,
    CalendarDays, Clock, ChevronLeft, ChevronRight, Check, Loader2,
    BookOpen, FlaskConical, Users as UsersIcon, Projector
} from 'lucide-react'
import { roomsApi, bookingsApi, uploadsApi } from '../../services/api'
import Swal from 'sweetalert2'

const AdminBooking = () => {
    const [step, setStep] = useState(1)
    const [selectedRoomType, setSelectedRoomType] = useState('all')
    const [selectedRoom, setSelectedRoom] = useState(null)
    const [selectedDate, setSelectedDate] = useState(null)
    const [startTime, setStartTime] = useState('09:00')
    const [endTime, setEndTime] = useState('10:00')
    const [bookingPurpose, setBookingPurpose] = useState('')
    const [rooms, setRooms] = useState([])
    const [loading, setLoading] = useState(true)
    const [bookedSlots, setBookedSlots] = useState([])
    const [submitting, setSubmitting] = useState(false)

    // Fetch rooms from API
    useEffect(() => {
        fetchRooms()
    }, [selectedRoomType])

    const fetchRooms = async () => {
        setLoading(true)
        try {
            const typeParam = selectedRoomType === 'all' ? null : selectedRoomType
            const data = await roomsApi.getAll(typeParam, true) // Admin sees all rooms
            setRooms(data.map(room => ({
                ...room,
                image: room.image_url ? uploadsApi.getImageUrl(room.image_url) : getDefaultImage(room.type)
            })))
        } catch (error) {
            console.error('Failed to fetch rooms:', error)
            setRooms([])
        }
        setLoading(false)
    }

    const getDefaultImage = (type) => {
        switch (type) {
            case 'lecture': return 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=400'
            case 'lab': return 'https://images.unsplash.com/photo-1516542076529-1ea3854896f2?w=400'
            case 'meeting': return 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400'
            default: return 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400'
        }
    }

    // Fetch booked slots when room and date change
    useEffect(() => {
        if (selectedRoom && selectedDate) {
            fetchBookedSlots()
        }
    }, [selectedRoom, selectedDate])

    const fetchBookedSlots = async () => {
        try {
            // Use dateKey directly (already in YYYY-MM-DD format)
            const data = await bookingsApi.getByRoomAndDate(selectedRoom.id, selectedDate.dateKey)
            setBookedSlots(data.map(b => ({
                startTime: b.start_time?.slice(0, 5) || b.start_time,
                endTime: b.end_time?.slice(0, 5) || b.end_time,
                bookedBy: b.user_name || 'ผู้จอง',
                status: b.status
            })))
        } catch (error) {
            console.error('Failed to fetch booked slots:', error)
            setBookedSlots([])
        }
    }

    // Room types
    const roomTypes = [
        { id: 'all', label: 'ทั้งหมด', icon: Building },
        { id: 'lecture', label: 'ห้องเรียน', icon: BookOpen },
        { id: 'lab', label: 'ห้อง Lab', icon: FlaskConical },
        { id: 'meeting', label: 'ห้องประชุม', icon: UsersIcon },
    ]

    // Generate time options (30 minute intervals)
    const generateTimeOptions = () => {
        const times = []
        for (let hour = 8; hour <= 20; hour++) {
            for (let min = 0; min < 60; min += 30) {
                const time = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`
                times.push(time)
            }
        }
        return times
    }

    const timeOptions = generateTimeOptions()

    // Generate calendar days using local time
    const generateCalendarDays = () => {
        const days = []
        const today = new Date()
        // Reset to start of day in local time
        today.setHours(0, 0, 0, 0)
        for (let i = 0; i < 14; i++) {
            const date = new Date(today)
            date.setDate(today.getDate() + i)
            const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
            days.push({
                dateKey: dateKey, // unique identifier for comparison
                date: date,
                dayName: date.toLocaleDateString('th-TH', { weekday: 'short' }),
                dayNumber: date.getDate(),
                month: date.toLocaleDateString('th-TH', { month: 'short' }),
                monthNum: date.getMonth() + 1,
                year: date.getFullYear(),
                isToday: i === 0
            })
        }
        return days
    }

    const calendarDays = generateCalendarDays()

    const getBookedSlotsForRoomAndDate = () => {
        if (!selectedRoom || !selectedDate) return []
        return bookedSlots
    }

    // Check if time slot has conflict
    const hasTimeConflict = () => {
        const slots = getBookedSlotsForRoomAndDate()
        const startMinutes = timeToMinutes(startTime)
        const endMinutes = timeToMinutes(endTime)

        return slots.some(slot => {
            const slotStart = timeToMinutes(slot.startTime)
            const slotEnd = timeToMinutes(slot.endTime)
            return (startMinutes < slotEnd && endMinutes > slotStart)
        })
    }

    const timeToMinutes = (time) => {
        const [hours, mins] = time.split(':').map(Number)
        return hours * 60 + mins
    }

    const handleSubmit = async () => {
        if (!selectedRoom || !selectedDate || !startTime || !endTime || !bookingPurpose) {
            Swal.fire({
                icon: 'warning',
                title: 'ข้อมูลไม่ครบ',
                text: 'กรุณากรอกข้อมูลให้ครบถ้วน',
                confirmButtonColor: '#8b5cf6'
            })
            return
        }

        if (hasTimeConflict()) {
            Swal.fire({
                icon: 'error',
                title: 'เวลาซ้ำกัน',
                text: 'ช่วงเวลาที่เลือกมีการจองแล้ว กรุณาเลือกเวลาอื่น',
                confirmButtonColor: '#8b5cf6'
            })
            return
        }

        setSubmitting(true)
        try {
            await bookingsApi.create({
                room_id: selectedRoom.id,
                booking_date: selectedDate.dateKey, // Use dateKey directly
                start_time: startTime,
                end_time: endTime,
                purpose: bookingPurpose
            })

            await Swal.fire({
                icon: 'success',
                title: 'สำเร็จ!',
                text: 'จองห้องสำเร็จ!',
                confirmButtonColor: '#8b5cf6'
            })
            // Reset form
            setStep(1)
            setSelectedRoom(null)
            setSelectedDate(null)
            setStartTime('09:00')
            setEndTime('10:00')
            setBookingPurpose('')
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.message,
                confirmButtonColor: '#8b5cf6'
            })
        }
        setSubmitting(false)
    }

    const getRoomTypeConfig = (type) => {
        switch (type) {
            case 'lecture':
                return { label: 'ห้องเรียน', bgColor: 'bg-blue-100', textColor: 'text-blue-700', icon: BookOpen }
            case 'lab':
                return { label: 'ห้อง Lab', bgColor: 'bg-purple-100', textColor: 'text-purple-700', icon: FlaskConical }
            case 'meeting':
                return { label: 'ห้องประชุม', bgColor: 'bg-emerald-100', textColor: 'text-emerald-700', icon: UsersIcon }
            default:
                return { label: 'ห้อง', bgColor: 'bg-gray-100', textColor: 'text-gray-700', icon: Building }
        }
    }

    const getFacilityIcon = (facility) => {
        switch (facility) {
            case 'projector': return Projector
            case 'computer': return Monitor
            case 'wifi': return Wifi
            case 'aircon': return Wind
            default: return Monitor
        }
    }

    const getFacilityLabel = (facility) => {
        switch (facility) {
            case 'projector': return 'โปรเจคเตอร์'
            case 'computer': return 'คอมพิวเตอร์'
            case 'wifi': return 'WiFi'
            case 'aircon': return 'เครื่องปรับอากาศ'
            case 'whiteboard': return 'ไวท์บอร์ด'
            case 'videoconf': return 'วิดีโอคอนเฟอเรนซ์'
            case 'printer': return 'เครื่องพิมพ์'
            case 'microphone': return 'ไมโครโฟน'
            default: return facility
        }
    }

    // Time slots visualization
    const renderTimeSlots = () => {
        const slots = []
        const bookedSlotsData = getBookedSlotsForRoomAndDate()

        for (let hour = 8; hour <= 20; hour++) {
            const timeStr = `${hour.toString().padStart(2, '0')}:00`
            const isBooked = bookedSlotsData.some(slot => {
                const slotStart = timeToMinutes(slot.startTime)
                const slotEnd = timeToMinutes(slot.endTime)
                const currentTime = hour * 60
                return currentTime >= slotStart && currentTime < slotEnd
            })

            const bookedSlot = bookedSlotsData.find(slot => {
                const slotStart = timeToMinutes(slot.startTime)
                const currentTime = hour * 60
                return currentTime === slotStart
            })

            slots.push(
                <div
                    key={hour}
                    className={`flex items-center gap-3 py-2 px-3 rounded-lg ${isBooked ? 'bg-red-50' : 'bg-gray-50'
                        }`}
                >
                    <span className="w-16 text-sm font-medium text-gray-600">{timeStr}</span>
                    {isBooked ? (
                        <span className="text-sm text-red-600">
                            {bookedSlot ? `${bookedSlot.startTime}-${bookedSlot.endTime} (${bookedSlot.bookedBy})` : 'ถูกจอง'}
                        </span>
                    ) : (
                        <span className="text-sm text-green-600">ว่าง</span>
                    )}
                </div>
            )
        }
        return slots
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">จองห้อง (Admin)</h1>
                <p className="text-gray-500 mt-1">เลือกห้องและเวลาที่ต้องการจอง</p>
            </div>

            {/* Progress Steps */}
            <div className="flex items-center justify-center gap-4">
                {[
                    { step: 1, label: 'เลือกห้อง' },
                    { step: 2, label: 'เลือกวันเวลา' },
                    { step: 3, label: 'ยืนยันการจอง' }
                ].map((s, index) => (
                    <div key={s.step} className="flex items-center">
                        <div className={`
                            w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all
                            ${step >= s.step
                                ? 'bg-primary-500 text-white'
                                : 'bg-gray-200 text-gray-500'
                            }
                        `}>
                            {step > s.step ? <Check className="w-5 h-5" /> : s.step}
                        </div>
                        <span className={`ml-2 text-sm ${step >= s.step ? 'text-primary-600 font-medium' : 'text-gray-400'}`}>
                            {s.label}
                        </span>
                        {index < 2 && (
                            <div className={`w-16 h-0.5 mx-4 ${step > s.step ? 'bg-primary-500' : 'bg-gray-200'}`} />
                        )}
                    </div>
                ))}
            </div>

            {/* Step 1: Room Selection */}
            {step === 1 && (
                <div className="space-y-6">
                    {/* Room Type Filter */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">ประเภทห้อง</h2>
                        <div className="flex flex-wrap gap-3">
                            {roomTypes.map((type) => {
                                const Icon = type.icon
                                return (
                                    <button
                                        key={type.id}
                                        onClick={() => setSelectedRoomType(type.id)}
                                        className={`
                                            flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all
                                            ${selectedRoomType === type.id
                                                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }
                                        `}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {type.label}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                            <span className="ml-3 text-gray-500">กำลังโหลดข้อมูลห้อง...</span>
                        </div>
                    )}

                    {/* Rooms Grid */}
                    {!loading && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {rooms.map((room) => {
                                const typeConfig = getRoomTypeConfig(room.type)
                                return (
                                    <button
                                        key={room.id}
                                        onClick={() => {
                                            setSelectedRoom(room)
                                            setStep(2)
                                        }}
                                        className={`
                                            text-left bg-white rounded-2xl overflow-hidden shadow-sm border-2 transition-all
                                            ${selectedRoom?.id === room.id
                                                ? 'border-primary-500 shadow-lg shadow-primary-500/20'
                                                : 'border-gray-100 hover:border-primary-300 hover:shadow-md'
                                            }
                                            ${!room.is_active ? 'opacity-60' : ''}
                                        `}
                                    >
                                        <div className="h-32 relative">
                                            <img
                                                src={room.image}
                                                alt={room.name}
                                                className="w-full h-full object-cover"
                                            />
                                            <span className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium ${typeConfig.bgColor} ${typeConfig.textColor}`}>
                                                {typeConfig.label}
                                            </span>
                                            {!room.is_active && (
                                                <span className="absolute top-3 right-3 px-3 py-1 bg-amber-500 text-white rounded-full text-xs font-medium">
                                                    ปิดปรับปรุง
                                                </span>
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <h3 className="font-semibold text-gray-800">{room.name}</h3>
                                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="w-4 h-4" />
                                                    {room.building}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Users className="w-4 h-4" />
                                                    {room.capacity} คน
                                                </span>
                                            </div>
                                            <div className="flex gap-2 mt-3">
                                                {room.facilities?.slice(0, 4).map((facility) => {
                                                    const Icon = getFacilityIcon(facility)
                                                    return (
                                                        <div key={facility} className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center" title={getFacilityLabel(facility)}>
                                                            <Icon className="w-4 h-4 text-gray-500" />
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    {/* No rooms message */}
                    {!loading && rooms.length === 0 && (
                        <div className="text-center py-12 text-gray-500">
                            <Building className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <p>ไม่พบห้องในระบบ</p>
                        </div>
                    )}
                </div>
            )}

            {/* Step 2: Date & Time Selection */}
            {step === 2 && selectedRoom && (
                <div className="space-y-6">
                    {/* Selected Room Summary */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-4">
                            <img src={selectedRoom.image} alt={selectedRoom.name} className="w-20 h-20 rounded-xl object-cover" />
                            <div>
                                <h3 className="font-semibold text-gray-800 text-lg">{selectedRoom.name}</h3>
                                <p className="text-gray-500">{selectedRoom.building} • {selectedRoom.capacity} คน</p>
                            </div>
                            <button
                                onClick={() => setStep(1)}
                                className="ml-auto text-primary-600 hover:text-primary-700 font-medium"
                            >
                                เปลี่ยนห้อง
                            </button>
                        </div>
                    </div>

                    {/* Calendar */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <CalendarDays className="w-5 h-5 text-primary-500" />
                            เลือกวันที่
                        </h2>
                        <div className="flex gap-3 overflow-x-auto pb-2">
                            {calendarDays.map((day, index) => (
                                <button
                                    key={index}
                                    onClick={() => setSelectedDate(day)}
                                    className={`
                                        flex-shrink-0 w-16 py-3 rounded-xl text-center transition-all
                                        ${selectedDate?.dateKey === day.dateKey
                                            ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                                            : day.isToday
                                                ? 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }
                                    `}
                                >
                                    <div className="text-xs font-medium">{day.dayName}</div>
                                    <div className="text-xl font-bold">{day.dayNumber}</div>
                                    <div className="text-xs">{day.month}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Time Slots Visualization */}
                    {selectedDate && (
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <Clock className="w-5 h-5 text-primary-500" />
                                ตารางเวลา - {selectedDate.dayNumber} {selectedDate.month}
                            </h2>

                            {/* Time slots grid */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
                                {renderTimeSlots()}
                            </div>

                            {/* Time Selection */}
                            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">เวลาเริ่ม</label>
                                    <select
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500"
                                    >
                                        {timeOptions.map((time) => (
                                            <option key={time} value={time}>{time}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">เวลาสิ้นสุด</label>
                                    <select
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500"
                                    >
                                        {timeOptions.map((time) => (
                                            <option key={time} value={time}>{time}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {hasTimeConflict() && (
                                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                                    <p className="text-red-700 text-sm">❌ ช่วงเวลานี้มีการจองแล้ว กรุณาเลือกเวลาอื่น</p>
                                </div>
                            )}

                            {/* Purpose */}
                            <div className="mt-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">วัตถุประสงค์การใช้ห้อง</label>
                                <textarea
                                    value={bookingPurpose}
                                    onChange={(e) => setBookingPurpose(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 resize-none"
                                    rows={3}
                                    placeholder="เช่น ประชุมทีมงาน, จัดอบรม..."
                                />
                            </div>
                        </div>
                    )}

                    {/* Navigation */}
                    <div className="flex justify-between">
                        <button
                            onClick={() => setStep(1)}
                            className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-800"
                        >
                            <ChevronLeft className="w-5 h-5" />
                            ย้อนกลับ
                        </button>
                        <button
                            onClick={() => setStep(3)}
                            disabled={!selectedDate || !bookingPurpose || hasTimeConflict()}
                            className="flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-600"
                        >
                            ดำเนินการต่อ
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && selectedRoom && selectedDate && (
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-lg font-semibold text-gray-800 mb-6">ยืนยันการจอง</h2>

                        <div className="space-y-4">
                            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                                <img src={selectedRoom.image} alt={selectedRoom.name} className="w-16 h-16 rounded-lg object-cover" />
                                <div>
                                    <h3 className="font-semibold text-gray-800">{selectedRoom.name}</h3>
                                    <p className="text-sm text-gray-500">{selectedRoom.building}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <div className="text-sm text-gray-500 mb-1">วันที่</div>
                                    <div className="font-semibold text-gray-800">
                                        {selectedDate.dayNumber} {selectedDate.month} {selectedDate.year + 543}
                                    </div>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <div className="text-sm text-gray-500 mb-1">เวลา</div>
                                    <div className="font-semibold text-gray-800">{startTime} - {endTime}</div>
                                </div>
                            </div>

                            <div className="p-4 bg-gray-50 rounded-xl">
                                <div className="text-sm text-gray-500 mb-1">วัตถุประสงค์</div>
                                <div className="font-semibold text-gray-800">{bookingPurpose}</div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-between">
                        <button
                            onClick={() => setStep(2)}
                            className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-800"
                        >
                            <ChevronLeft className="w-5 h-5" />
                            ย้อนกลับ
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:from-primary-600 hover:to-primary-700 disabled:opacity-50"
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    กำลังจอง...
                                </>
                            ) : (
                                <>
                                    <Check className="w-5 h-5" />
                                    ยืนยันการจอง
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminBooking
