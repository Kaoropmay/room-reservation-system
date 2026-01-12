import { useState, useEffect } from 'react'
import {
    Building, Users, Monitor, Wifi, Wind, MapPin,
    CalendarDays, Clock, ChevronLeft, ChevronRight, Check, Loader2
} from 'lucide-react'
import { roomsApi, bookingsApi, uploadsApi } from '../../services/api'
import Swal from 'sweetalert2'

const StudentBooking = () => {
    const [step, setStep] = useState(1)
    const [selectedRoom, setSelectedRoom] = useState(null)
    const [selectedDate, setSelectedDate] = useState(null)
    const [startTime, setStartTime] = useState('09:00')
    const [endTime, setEndTime] = useState('10:00')
    const [bookingPurpose, setBookingPurpose] = useState('')
    const [rooms, setRooms] = useState([])
    const [bookedSlots, setBookedSlots] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)

    // Fetch meeting rooms from API (students can only book meeting rooms)
    useEffect(() => {
        fetchRooms()
    }, [])

    const fetchRooms = async () => {
        setLoading(true)
        try {
            const data = await roomsApi.getAll('meeting')
            setRooms(data.filter(room => room.is_active).map(room => ({
                ...room,
                image: room.image_url ? uploadsApi.getImageUrl(room.image_url) : 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400'
            })))
        } catch (error) {
            console.error('Failed to fetch rooms:', error)
            setRooms([])
        }
        setLoading(false)
    }

    // Fetch booked slots when room and date change
    useEffect(() => {
        if (selectedRoom && selectedDate) {
            fetchBookedSlots()
        }
    }, [selectedRoom, selectedDate])

    const fetchBookedSlots = async () => {
        if (!selectedRoom || !selectedDate) return
        try {
            // Use dateKey directly (already in YYYY-MM-DD format)
            const data = await bookingsApi.getByRoomAndDate(selectedRoom.id, selectedDate.dateKey)
            setBookedSlots(data.map(slot => ({
                roomId: selectedRoom.id,
                startTime: slot.start_time?.slice(0, 5) || slot.start_time,
                endTime: slot.end_time?.slice(0, 5) || slot.end_time,
                bookedBy: slot.booked_by
            })))
        } catch (error) {
            console.error('Failed to fetch booked slots:', error)
            setBookedSlots([])
        }
    }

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

    const getFacilityIcon = (facility) => {
        switch (facility) {
            case 'projector': return <Monitor className="w-4 h-4" />
            case 'wifi': return <Wifi className="w-4 h-4" />
            case 'aircon': return <Wind className="w-4 h-4" />
            default: return null
        }
    }

    // Validate time selection
    const isValidTimeRange = () => {
        if (!startTime || !endTime) return false
        const start = startTime.split(':').map(Number)
        const end = endTime.split(':').map(Number)
        const startMinutes = start[0] * 60 + start[1]
        const endMinutes = end[0] * 60 + end[1]
        return endMinutes > startMinutes
    }

    // Calculate duration
    const calculateDuration = () => {
        if (!startTime || !endTime) return ''
        const start = startTime.split(':').map(Number)
        const end = endTime.split(':').map(Number)
        const startMinutes = start[0] * 60 + start[1]
        const endMinutes = end[0] * 60 + end[1]
        const diffMinutes = endMinutes - startMinutes

        if (diffMinutes <= 0) return 'ไม่ถูกต้อง'

        const hours = Math.floor(diffMinutes / 60)
        const mins = diffMinutes % 60
        if (hours > 0 && mins > 0) {
            return `${hours} ชั่วโมง ${mins} นาที`
        } else if (hours > 0) {
            return `${hours} ชั่วโมง`
        } else {
            return `${mins} นาที`
        }
    }

    // Get booked slots for selected room and date
    const getBookedSlotsForRoomAndDate = () => {
        if (!selectedRoom || !selectedDate) return []
        return bookedSlots.filter(slot => slot.roomId === selectedRoom.id)
    }

    // Check if selected time conflicts with existing bookings
    const isTimeConflict = () => {
        if (!startTime || !endTime || !isValidTimeRange()) return false
        const bookedForDay = getBookedSlotsForRoomAndDate()

        const selectedStart = startTime.split(':').map(Number)
        const selectedEnd = endTime.split(':').map(Number)
        const selectedStartMins = selectedStart[0] * 60 + selectedStart[1]
        const selectedEndMins = selectedEnd[0] * 60 + selectedEnd[1]

        for (const slot of bookedForDay) {
            const bookedStart = slot.startTime.split(':').map(Number)
            const bookedEnd = slot.endTime.split(':').map(Number)
            const bookedStartMins = bookedStart[0] * 60 + bookedStart[1]
            const bookedEndMins = bookedEnd[0] * 60 + bookedEnd[1]

            // Check for overlap
            if (selectedStartMins < bookedEndMins && selectedEndMins > bookedStartMins) {
                return true
            }
        }
        return false
    }

    // Check if time selection is valid (no conflict and valid range)
    const canProceed = () => {
        return isValidTimeRange() && !isTimeConflict()
    }

    const handleSubmit = async () => {
        if (!selectedRoom || !selectedDate || !startTime || !endTime) {
            Swal.fire({
                icon: 'warning',
                title: 'ข้อมูลไม่ครบ',
                text: 'กรุณากรอกข้อมูลให้ครบถ้วน',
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
                text: 'ส่งคำขอจองเรียบร้อย! รอการอนุมัติจากผู้ดูแลระบบ',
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

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">จองห้องประชุม</h1>
                <p className="text-gray-500 mt-1">เลือกห้องประชุมและเวลาที่ต้องการจอง</p>
            </div>

            {/* Progress Steps */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                    {[
                        { num: 1, label: 'เลือกห้อง' },
                        { num: 2, label: 'เลือกวัน-เวลา' },
                        { num: 3, label: 'ยืนยันการจอง' }
                    ].map((s, index) => (
                        <div key={s.num} className="flex items-center">
                            <div className={`
                flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-all
                ${step >= s.num
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-gray-100 text-gray-400'
                                }
              `}>
                                {step > s.num ? <Check className="w-5 h-5" /> : s.num}
                            </div>
                            <span className={`ml-3 font-medium ${step >= s.num ? 'text-gray-800' : 'text-gray-400'}`}>
                                {s.label}
                            </span>
                            {index < 2 && (
                                <div className={`w-24 h-1 mx-4 rounded-full ${step > s.num ? 'bg-primary-500' : 'bg-gray-100'}`} />
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Step 1: Select Room */}
            {step === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {rooms.map((room) => (
                        <div
                            key={room.id}
                            onClick={() => setSelectedRoom(room)}
                            className={`
                bg-white rounded-2xl overflow-hidden shadow-sm border-2 cursor-pointer transition-all duration-300 hover:shadow-lg
                ${selectedRoom?.id === room.id ? 'border-primary-500 ring-4 ring-primary-100' : 'border-gray-100'}
              `}
                        >
                            <div className="h-48 bg-gray-200 relative overflow-hidden">
                                <img
                                    src={room.image}
                                    alt={room.name}
                                    className="w-full h-full object-cover"
                                />
                                {selectedRoom?.id === room.id && (
                                    <div className="absolute top-3 right-3 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                                        <Check className="w-5 h-5 text-white" />
                                    </div>
                                )}
                            </div>
                            <div className="p-5">
                                <h3 className="text-lg font-semibold text-gray-800">{room.name}</h3>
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
                                <div className="flex gap-2 mt-4">
                                    {room.facilities.slice(0, 4).map((facility) => (
                                        <span
                                            key={facility}
                                            className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500"
                                        >
                                            {getFacilityIcon(facility)}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Step 2: Select Date & Time */}
            {step === 2 && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Calendar */}
                    <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-800">เลือกวันที่</h3>
                            <div className="flex gap-2">
                                <button className="p-2 hover:bg-gray-100 rounded-lg">
                                    <ChevronLeft className="w-5 h-5 text-gray-600" />
                                </button>
                                <button className="p-2 hover:bg-gray-100 rounded-lg">
                                    <ChevronRight className="w-5 h-5 text-gray-600" />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 gap-3">
                            {calendarDays.map((day, index) => (
                                <button
                                    key={index}
                                    onClick={() => setSelectedDate(day)}
                                    className={`
                    p-3 rounded-xl text-center transition-all
                    ${selectedDate?.dateKey === day.dateKey
                                            ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                                            : day.isToday
                                                ? 'bg-primary-50 text-primary-700 border-2 border-primary-200'
                                                : 'hover:bg-gray-100'
                                        }
                  `}
                                >
                                    <p className="text-xs font-medium opacity-70">{day.dayName}</p>
                                    <p className="text-xl font-bold mt-1">{day.dayNumber}</p>
                                    <p className="text-xs mt-1">{day.month}</p>
                                </button>
                            ))}
                        </div>

                        {/* Time Selection */}
                        {selectedDate && (
                            <div className="mt-8">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">เลือกเวลา</h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Start Time */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Clock className="w-4 h-4 inline mr-2" />
                                            เวลาเริ่มต้น
                                        </label>
                                        <input
                                            type="time"
                                            value={startTime}
                                            onChange={(e) => setStartTime(e.target.value)}
                                            min="08:00"
                                            max="20:00"
                                            step="1800"
                                            lang="th"
                                            className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all text-lg font-medium [&::-webkit-datetime-edit-ampm-field]:hidden"
                                        />
                                    </div>

                                    {/* End Time */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Clock className="w-4 h-4 inline mr-2" />
                                            เวลาสิ้นสุด
                                        </label>
                                        <input
                                            type="time"
                                            value={endTime}
                                            onChange={(e) => setEndTime(e.target.value)}
                                            min="08:00"
                                            max="20:00"
                                            step="1800"
                                            lang="th"
                                            className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all text-lg font-medium [&::-webkit-datetime-edit-ampm-field]:hidden"
                                        />
                                    </div>
                                </div>

                                {/* Duration Display */}
                                <div className={`mt-4 p-4 rounded-xl ${canProceed() ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
                                    <div className="flex items-center justify-between">
                                        <span className={canProceed() ? 'text-emerald-700' : 'text-red-700'}>
                                            ระยะเวลา:
                                        </span>
                                        <span className={`font-semibold ${canProceed() ? 'text-emerald-700' : 'text-red-700'}`}>
                                            {calculateDuration()}
                                        </span>
                                    </div>
                                    {!isValidTimeRange() && (
                                        <p className="text-sm text-red-600 mt-2">
                                            ⚠️ เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น
                                        </p>
                                    )}
                                    {isValidTimeRange() && isTimeConflict() && (
                                        <p className="text-sm text-red-600 mt-2">
                                            ❌ เวลาที่เลือกทับซ้อนกับการจองที่มีอยู่แล้ว กรุณาเลือกเวลาอื่น
                                        </p>
                                    )}
                                </div>

                                {/* Booked Slots Display */}
                                {getBookedSlotsForRoomAndDate().length > 0 && (
                                    <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                                        <p className="text-sm font-medium text-amber-800 mb-3">📅 ช่วงเวลาที่ถูกจองแล้วในวันนี้:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {getBookedSlotsForRoomAndDate().map((slot, index) => (
                                                <span
                                                    key={index}
                                                    className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm font-medium"
                                                >
                                                    {slot.startTime} - {slot.endTime}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Quick Duration Buttons */}
                                <div className="mt-4">
                                    <p className="text-sm text-gray-500 mb-2">เลือกระยะเวลาด่วน:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {[
                                            { label: '30 นาที', mins: 30 },
                                            { label: '1 ชั่วโมง', mins: 60 },
                                            { label: '1.5 ชั่วโมง', mins: 90 },
                                            { label: '2 ชั่วโมง', mins: 120 },
                                            { label: '3 ชั่วโมง', mins: 180 },
                                        ].map((preset) => (
                                            <button
                                                key={preset.label}
                                                type="button"
                                                onClick={() => {
                                                    const start = startTime.split(':').map(Number)
                                                    const startMinutes = start[0] * 60 + start[1]
                                                    const endMinutes = startMinutes + preset.mins
                                                    const endHour = Math.floor(endMinutes / 60)
                                                    const endMin = endMinutes % 60
                                                    if (endHour <= 20) {
                                                        setEndTime(`${endHour.toString().padStart(2, '0')}:${endMin.toString().padStart(2, '0')}`)
                                                    }
                                                }}
                                                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                                            >
                                                {preset.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Selected Room Info */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">ห้องที่เลือก</h3>
                        {selectedRoom && (
                            <div>
                                <img
                                    src={selectedRoom.image}
                                    alt={selectedRoom.name}
                                    className="w-full h-40 object-cover rounded-xl mb-4"
                                />
                                <h4 className="font-semibold text-gray-800">{selectedRoom.name}</h4>
                                <p className="text-gray-500 text-sm mt-1">{selectedRoom.building}</p>
                                <div className="flex items-center gap-2 mt-3 text-sm text-gray-600">
                                    <Users className="w-4 h-4" />
                                    <span>ความจุ {selectedRoom.capacity} คน</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Step 3: Confirm */}
            {step === 3 && (
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                        <h3 className="text-xl font-semibold text-gray-800 mb-6">ยืนยันการจอง</h3>

                        <div className="space-y-4 mb-6">
                            <div className="flex items-center justify-between py-3 border-b border-gray-100">
                                <span className="text-gray-500">ห้อง</span>
                                <span className="font-semibold text-gray-800">{selectedRoom?.name}</span>
                            </div>
                            <div className="flex items-center justify-between py-3 border-b border-gray-100">
                                <span className="text-gray-500">อาคาร</span>
                                <span className="font-semibold text-gray-800">{selectedRoom?.building}</span>
                            </div>
                            <div className="flex items-center justify-between py-3 border-b border-gray-100">
                                <span className="text-gray-500">วันที่</span>
                                <span className="font-semibold text-gray-800">
                                    {selectedDate?.dayNumber} {selectedDate?.month} 2026
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-3 border-b border-gray-100">
                                <span className="text-gray-500">เวลา</span>
                                <span className="font-semibold text-gray-800">
                                    {startTime} - {endTime} น.
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-3 border-b border-gray-100">
                                <span className="text-gray-500">ระยะเวลา</span>
                                <span className="font-semibold text-primary-600">
                                    {calculateDuration()}
                                </span>
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                วัตถุประสงค์การใช้งาน
                            </label>
                            <textarea
                                value={bookingPurpose}
                                onChange={(e) => setBookingPurpose(e.target.value)}
                                rows={3}
                                className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                placeholder="กรุณาระบุวัตถุประสงค์การใช้ห้อง..."
                            />
                        </div>

                        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">
                            <p>📌 หมายเหตุ: การจองจะถูกส่งไปยังผู้ดูแลระบบเพื่ออนุมัติ คุณจะได้รับการแจ้งเตือนเมื่อคำขอได้รับการตอบรับ</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between">
                <button
                    onClick={() => setStep(step - 1)}
                    disabled={step === 1}
                    className={`
            px-6 py-3 rounded-xl font-medium transition-all
            ${step === 1
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }
          `}
                >
                    ย้อนกลับ
                </button>

                {step < 3 ? (
                    <button
                        onClick={() => setStep(step + 1)}
                        disabled={(step === 1 && !selectedRoom) || (step === 2 && (!selectedDate || !canProceed()))}
                        className={`
              px-8 py-3 rounded-xl font-semibold transition-all
              ${((step === 1 && !selectedRoom) || (step === 2 && (!selectedDate || !canProceed())))
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30 hover:shadow-xl'
                            }
            `}
                    >
                        ถัดไป
                    </button>
                ) : (
                    <button
                        onClick={handleSubmit}
                        className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/30 hover:shadow-xl transition-all"
                    >
                        ยืนยันการจอง
                    </button>
                )}
            </div>
        </div>
    )
}

export default StudentBooking
