import { useState, useEffect, useRef } from 'react'
import {
    Search, Plus, Edit2, Trash2, X, Building, Users,
    BookOpen, FlaskConical, Monitor, Wifi, Wind, Projector,
    Power, ToggleLeft, ToggleRight, Loader2, ImagePlus, Upload
} from 'lucide-react'
import { roomsApi, uploadsApi } from '../../services/api'
import Swal from 'sweetalert2'

const AdminRooms = () => {
    const [searchQuery, setSearchQuery] = useState('')
    const [typeFilter, setTypeFilter] = useState('all')
    const [showModal, setShowModal] = useState(false)
    const [editingRoom, setEditingRoom] = useState(null)
    const [rooms, setRooms] = useState([])
    const [loading, setLoading] = useState(true)
    const [formData, setFormData] = useState({
        name: '',
        building: '',
        floor: '',
        type: 'lecture',
        description: '',
        capacity: '',
        image_url: '',
        facilities: []
    })
    const [submitting, setSubmitting] = useState(false)
    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState(null)
    const [uploading, setUploading] = useState(false)
    const fileInputRef = useRef(null)

    // Fetch rooms from API
    useEffect(() => {
        fetchRooms()
    }, [])

    const fetchRooms = async () => {
        setLoading(true)
        try {
            // Admin sees all rooms including inactive ones
            const data = await roomsApi.getAll(null, true)
            // Map API data to component format
            const mappedRooms = data.map(room => ({
                ...room,
                status: room.is_active ? 'active' : 'maintenance',
                bookings: 0 // placeholder
            }))
            setRooms(mappedRooms)
        } catch (error) {
            console.error('Failed to fetch rooms:', error)
            setRooms([])
        }
        setLoading(false)
    }

    const facilityOptions = [
        { id: 'projector', label: 'โปรเจคเตอร์', icon: Projector },
        { id: 'whiteboard', label: 'ไวท์บอร์ด', icon: BookOpen },
        { id: 'wifi', label: 'WiFi', icon: Wifi },
        { id: 'aircon', label: 'แอร์', icon: Wind },
        { id: 'computer', label: 'คอมพิวเตอร์', icon: Monitor },
        { id: 'videoconf', label: 'Video Conference', icon: Monitor },
    ]

    const filteredRooms = rooms
        .filter(r => typeFilter === 'all' || r.type === typeFilter)
        .filter(r =>
            searchQuery === '' ||
            r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.building.toLowerCase().includes(searchQuery.toLowerCase())
        )

    const getRoomTypeConfig = (type) => {
        const config = {
            lecture: { label: 'ห้องเรียน', icon: BookOpen, bgColor: 'bg-blue-100', textColor: 'text-blue-700', iconBg: 'bg-blue-500' },
            lab: { label: 'ห้อง Lab', icon: FlaskConical, bgColor: 'bg-purple-100', textColor: 'text-purple-700', iconBg: 'bg-purple-500' },
            meeting: { label: 'ห้องประชุม', icon: Users, bgColor: 'bg-teal-100', textColor: 'text-teal-700', iconBg: 'bg-teal-500' }
        }
        return config[type]
    }

    const getFacilityLabel = (facilityId) => {
        const facility = facilityOptions.find(f => f.id === facilityId)
        return facility ? facility.label : facilityId
    }

    const openAddModal = () => {
        setEditingRoom(null)
        setFormData({
            name: '',
            building: '',
            floor: '',
            type: 'lecture',
            description: '',
            capacity: '',
            image_url: '',
            facilities: []
        })
        setImageFile(null)
        setImagePreview(null)
        setShowModal(true)
    }

    const openEditModal = (room) => {
        setEditingRoom(room)
        setFormData({
            name: room.name,
            building: room.building,
            floor: room.floor || '',
            type: room.type,
            description: room.description || '',
            capacity: room.capacity?.toString() || '',
            image_url: room.image_url || '',
            facilities: room.facilities || []
        })
        setImageFile(null)
        setImagePreview(room.image_url ? uploadsApi.getImageUrl(room.image_url) : null)
        setShowModal(true)
    }

    const handleImageChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            setImageFile(file)
            const reader = new FileReader()
            reader.onloadend = () => {
                setImagePreview(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const removeImage = () => {
        setImageFile(null)
        setImagePreview(null)
        setFormData({ ...formData, image_url: '' })
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            let imageUrl = formData.image_url

            // Upload image if new file selected
            if (imageFile) {
                setUploading(true)
                const uploadResult = await uploadsApi.uploadRoomImage(imageFile)
                imageUrl = uploadResult.image_url
                setUploading(false)
            }

            const roomData = {
                name: formData.name,
                building: formData.building,
                floor: formData.floor,
                capacity: parseInt(formData.capacity),
                type: formData.type,
                description: formData.description,
                image_url: imageUrl,
                facilities: formData.facilities
            }

            if (editingRoom) {
                await roomsApi.update(editingRoom.id, roomData)
                Swal.fire({ icon: 'success', title: 'สำเร็จ!', text: 'แก้ไขข้อมูลห้องเรียบร้อยแล้ว', confirmButtonColor: '#8b5cf6' })
            } else {
                await roomsApi.create(roomData)
                Swal.fire({ icon: 'success', title: 'สำเร็จ!', text: 'เพิ่มห้องใหม่เรียบร้อยแล้ว', confirmButtonColor: '#8b5cf6' })
            }
            setShowModal(false)
            setImageFile(null)
            setImagePreview(null)
            fetchRooms()
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message, confirmButtonColor: '#8b5cf6' })
        }
        setSubmitting(false)
        setUploading(false)
    }

    const handleDelete = async (room) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: `ต้องการลบ "${room.name}" หรือไม่?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ลบ',
            cancelButtonText: 'ยกเลิก'
        })
        if (result.isConfirmed) {
            try {
                await roomsApi.delete(room.id)
                Swal.fire({ icon: 'success', title: 'ลบแล้ว!', text: 'ลบห้องเรียบร้อยแล้ว', confirmButtonColor: '#8b5cf6' })
                fetchRooms()
            } catch (error) {
                Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message, confirmButtonColor: '#8b5cf6' })
            }
        }
    }

    const handleToggleStatus = async (room) => {
        const newStatus = room.status === 'active' ? 'maintenance' : 'active'
        const statusText = newStatus === 'active' ? 'เปิดใช้งาน' : 'ปิดปรับปรุง'
        const result = await Swal.fire({
            title: 'ยืนยัน?',
            text: `ต้องการ${statusText} "${room.name}" หรือไม่?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#8b5cf6',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        })
        if (result.isConfirmed) {
            try {
                await roomsApi.update(room.id, { is_active: newStatus === 'active' })
                Swal.fire({ icon: 'success', title: 'สำเร็จ!', text: `${statusText}ห้องเรียบร้อยแล้ว`, confirmButtonColor: '#8b5cf6' })
                fetchRooms()
            } catch (error) {
                Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message, confirmButtonColor: '#8b5cf6' })
            }
        }
    }

    const toggleFacility = (facilityId) => {
        if (formData.facilities.includes(facilityId)) {
            setFormData({
                ...formData,
                facilities: formData.facilities.filter(f => f !== facilityId)
            })
        } else {
            setFormData({
                ...formData,
                facilities: [...formData.facilities, facilityId]
            })
        }
    }

    const roomCounts = {
        all: rooms.length,
        lecture: rooms.filter(r => r.type === 'lecture').length,
        lab: rooms.filter(r => r.type === 'lab').length,
        meeting: rooms.filter(r => r.type === 'meeting').length,
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">จัดการห้อง</h1>
                    <p className="text-gray-500 mt-1">เพิ่ม แก้ไข หรือลบข้อมูลห้อง</p>
                </div>
                <button
                    onClick={openAddModal}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium rounded-xl shadow-lg shadow-primary-500/30 hover:shadow-xl transition-all"
                >
                    <Plus className="w-5 h-5" />
                    เพิ่มห้องใหม่
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl p-4 border border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Building className="w-5 h-5 text-gray-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-800">{roomCounts.all}</p>
                            <p className="text-xs text-gray-500">ห้องทั้งหมด</p>
                        </div>
                    </div>
                </div>
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-blue-700">{roomCounts.lecture}</p>
                            <p className="text-xs text-blue-600">ห้องเรียน</p>
                        </div>
                    </div>
                </div>
                <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                            <FlaskConical className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-purple-700">{roomCounts.lab}</p>
                            <p className="text-xs text-purple-600">ห้อง Lab</p>
                        </div>
                    </div>
                </div>
                <div className="bg-teal-50 rounded-xl p-4 border border-teal-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
                            <Users className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-teal-700">{roomCounts.meeting}</p>
                            <p className="text-xs text-teal-600">ห้องประชุม</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 flex flex-col md:flex-row gap-4">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="ค้นหาชื่อห้องหรืออาคาร..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition-all"
                    />
                </div>

                {/* Type Filter */}
                <div className="flex gap-2">
                    {[
                        { value: 'all', label: 'ทั้งหมด' },
                        { value: 'lecture', label: 'ห้องเรียน' },
                        { value: 'lab', label: 'ห้อง Lab' },
                        { value: 'meeting', label: 'ห้องประชุม' },
                    ].map((type) => (
                        <button
                            key={type.value}
                            onClick={() => setTypeFilter(type.value)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${typeFilter === type.value
                                ? 'bg-primary-500 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {type.label}
                        </button>
                    ))}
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
            {!loading && <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRooms.map((room) => {
                    const typeConfig = getRoomTypeConfig(room.type)
                    const TypeIcon = typeConfig?.icon || Building

                    return (
                        <div
                            key={room.id}
                            className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition-all"
                        >
                            <div className={`h-32 ${room.image_url ? '' : typeConfig.iconBg} flex items-center justify-center relative overflow-hidden`}>
                                {room.image_url ? (
                                    <img
                                        src={uploadsApi.getImageUrl(room.image_url)}
                                        alt={room.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.style.display = 'none'
                                            e.target.parentElement.classList.add(typeConfig.iconBg)
                                        }}
                                    />
                                ) : (
                                    <TypeIcon className="w-16 h-16 text-white/30" />
                                )}
                                <span className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium ${typeConfig.bgColor} ${typeConfig.textColor}`}>
                                    {typeConfig.label}
                                </span>
                                {room.status === 'maintenance' && (
                                    <span className="absolute top-3 right-3 px-3 py-1 bg-amber-500 text-white rounded-full text-xs font-medium">
                                        ซ่อมบำรุง
                                    </span>
                                )}
                            </div>
                            <div className="p-5">
                                <h3 className="text-lg font-semibold text-gray-800">{room.name}</h3>
                                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                    <span className="flex items-center gap-1">
                                        <Building className="w-4 h-4" />
                                        {room.building}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Users className="w-4 h-4" />
                                        {room.capacity} คน
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-1 mt-4">
                                    {room.facilities.slice(0, 4).map((facility) => (
                                        <span
                                            key={facility}
                                            className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                                        >
                                            {getFacilityLabel(facility)}
                                        </span>
                                    ))}
                                    {room.facilities.length > 4 && (
                                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                                            +{room.facilities.length - 4}
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                                    <span className="text-sm text-gray-500">
                                        {room.bookings} การจอง/เดือน
                                    </span>
                                    <div className="flex gap-1">
                                        {/* Toggle Status Button */}
                                        <button
                                            onClick={() => handleToggleStatus(room)}
                                            className={`p-2 rounded-lg transition-colors ${room.status === 'active'
                                                ? 'text-emerald-600 hover:bg-emerald-50'
                                                : 'text-amber-600 hover:bg-amber-50'
                                                }`}
                                            title={room.status === 'active' ? 'ปิดปรับปรุง' : 'เปิดใช้งาน'}
                                        >
                                            {room.status === 'active' ? (
                                                <ToggleRight className="w-5 h-5" />
                                            ) : (
                                                <ToggleLeft className="w-5 h-5" />
                                            )}
                                        </button>
                                        <button
                                            onClick={() => openEditModal(room)}
                                            className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                            title="แก้ไข"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(room)}
                                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="ลบ"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>}

            {!loading && filteredRooms.length === 0 && (
                <div className="bg-white rounded-2xl p-12 text-center">
                    <Building className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">ไม่พบห้อง</h3>
                    <p className="text-gray-500">ไม่มีห้องตามเงื่อนไขที่เลือก</p>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg animate-scale-in max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                            <h3 className="text-lg font-semibold text-gray-800">
                                {editingRoom ? 'แก้ไขข้อมูลห้อง' : 'เพิ่มห้องใหม่'}
                            </h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            {/* Room Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    ชื่อห้อง *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                    placeholder="เช่น ห้องเรียน C301"
                                    required
                                />
                            </div>

                            {/* Building & Floor */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        อาคาร *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.building}
                                        onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                        placeholder="เช่น อาคาร A"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        ชั้น
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.floor}
                                        onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                        placeholder="เช่น 3"
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    รายละเอียด
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all resize-none"
                                    placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับห้อง"
                                    rows={2}
                                />
                            </div>

                            {/* Image Upload */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    <div className="flex items-center gap-2">
                                        <ImagePlus className="w-4 h-4" />
                                        รูปภาพห้อง
                                    </div>
                                </label>
                                <div className="space-y-3">
                                    {/* Hidden file input */}
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />

                                    {/* Image Preview or Upload Button */}
                                    {imagePreview ? (
                                        <div className="relative">
                                            <img
                                                src={imagePreview}
                                                alt="Room preview"
                                                className="w-full h-40 object-cover rounded-xl border-2 border-gray-100"
                                            />
                                            <button
                                                type="button"
                                                onClick={removeImage}
                                                className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="absolute bottom-2 right-2 px-3 py-1.5 bg-white/90 text-gray-700 rounded-lg text-sm font-medium hover:bg-white transition-colors"
                                            >
                                                เปลี่ยนรูป
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="w-full h-40 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center gap-3 hover:border-primary-400 hover:bg-primary-50/50 transition-all cursor-pointer"
                                        >
                                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                                                <Upload className="w-6 h-6 text-gray-400" />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-sm font-medium text-gray-600">คลิกเพื่ออัพโหลดรูปภาพ</p>
                                                <p className="text-xs text-gray-400 mt-1">JPEG, PNG, GIF, WebP (สูงสุด 5MB)</p>
                                            </div>
                                        </button>
                                    )}

                                    {uploading && (
                                        <div className="flex items-center gap-2 text-sm text-primary-600">
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            กำลังอัพโหลดรูปภาพ...
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Type */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    ประเภทห้อง
                                </label>
                                <div className="grid grid-cols-3 gap-3">
                                    {[
                                        { value: 'lecture', label: 'ห้องเรียน', icon: BookOpen },
                                        { value: 'lab', label: 'ห้อง Lab', icon: FlaskConical },
                                        { value: 'meeting', label: 'ห้องประชุม', icon: Users },
                                    ].map((type) => (
                                        <button
                                            key={type.value}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, type: type.value })}
                                            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${formData.type === type.value
                                                ? 'border-primary-500 bg-primary-50 text-primary-700'
                                                : 'border-gray-100 hover:border-gray-200'
                                                }`}
                                        >
                                            <type.icon className="w-6 h-6" />
                                            <span className="text-sm font-medium">{type.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Capacity */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    ความจุ (คน)
                                </label>
                                <input
                                    type="number"
                                    value={formData.capacity}
                                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                    placeholder="เช่น 40"
                                    required
                                    min="1"
                                />
                            </div>

                            {/* Facilities */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    อุปกรณ์/สิ่งอำนวยความสะดวก
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {facilityOptions.map((facility) => (
                                        <button
                                            key={facility.id}
                                            type="button"
                                            onClick={() => toggleFacility(facility.id)}
                                            className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all ${formData.facilities.includes(facility.id)
                                                ? 'border-primary-500 bg-primary-50 text-primary-700'
                                                : 'border-gray-100 hover:border-gray-200'
                                                }`}
                                        >
                                            <facility.icon className="w-5 h-5" />
                                            <span className="text-sm">{facility.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Submit */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-5 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-5 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:shadow-xl transition-all"
                                >
                                    {editingRoom ? 'บันทึก' : 'เพิ่มห้อง'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminRooms
