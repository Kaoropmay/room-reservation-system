import { useState, useEffect, useRef } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
    Building2,
    LayoutDashboard,
    CalendarDays,
    BookOpen,
    ClipboardList,
    Users,
    DoorOpen,
    Bell,
    Search,
    Menu,
    X,
    LogOut,
    Settings,
    ChevronDown,
    User,
    CheckCircle,
    Clock,
    XCircle,
    MapPin
} from 'lucide-react'
import { bookingsApi, roomsApi, authApi } from '../services/api'

const DashboardLayout = ({ role }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [userMenuOpen, setUserMenuOpen] = useState(false)
    const [notificationOpen, setNotificationOpen] = useState(false)
    const [notifications, setNotifications] = useState([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [searchQuery, setSearchQuery] = useState('')
    const [searchResults, setSearchResults] = useState([])
    const [showSearchResults, setShowSearchResults] = useState(false)
    const [user, setUser] = useState(null)
    const navigate = useNavigate()
    const searchRef = useRef(null)

    // Load user info
    useEffect(() => {
        const currentUser = authApi.getCurrentUser()
        setUser(currentUser)
    }, [])

    // Fetch notifications (approved/rejected bookings)
    useEffect(() => {
        fetchNotifications()
        // Poll for new notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000)
        return () => clearInterval(interval)
    }, [])

    const fetchNotifications = async () => {
        try {
            const bookings = await bookingsApi.getMyBookings()
            // Get recent status changes (approved/rejected in last 7 days)
            const recentNotifications = bookings
                .filter(b => b.status === 'approved' || b.status === 'rejected')
                .filter(b => {
                    const updatedDate = new Date(b.updated_at || b.created_at)
                    const sevenDaysAgo = new Date()
                    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
                    return updatedDate >= sevenDaysAgo
                })
                .slice(0, 10)
                .map(b => ({
                    id: b.id,
                    type: b.status,
                    room: b.room_name || 'ห้อง',
                    date: new Date(b.booking_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }),
                    time: `${b.start_time?.slice(0, 5)} - ${b.end_time?.slice(0, 5)}`,
                    read: localStorage.getItem(`notification_${b.id}_read`) === 'true'
                }))

            setNotifications(recentNotifications)
            setUnreadCount(recentNotifications.filter(n => !n.read).length)
        } catch (error) {
            console.log('Failed to fetch notifications')
        }
    }

    const markAsRead = (id) => {
        localStorage.setItem(`notification_${id}_read`, 'true')
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
        setUnreadCount(prev => Math.max(0, prev - 1))
    }

    const markAllAsRead = () => {
        notifications.forEach(n => {
            localStorage.setItem(`notification_${n.id}_read`, 'true')
        })
        setNotifications(prev => prev.map(n => ({ ...n, read: true })))
        setUnreadCount(0)
    }

    // Search rooms
    const handleSearch = async (query) => {
        setSearchQuery(query)
        if (query.length < 2) {
            setSearchResults([])
            setShowSearchResults(false)
            return
        }

        try {
            const rooms = await roomsApi.getAll()
            const filtered = rooms.filter(room =>
                room.name.toLowerCase().includes(query.toLowerCase()) ||
                room.building?.toLowerCase().includes(query.toLowerCase())
            ).slice(0, 5)
            setSearchResults(filtered)
            setShowSearchResults(true)
        } catch (error) {
            console.log('Search failed')
        }
    }

    const handleRoomClick = (room) => {
        setShowSearchResults(false)
        setSearchQuery('')
        // Navigate to booking page with room pre-selected
        navigate(`/${role}/booking`, { state: { selectedRoom: room } })
    }

    // Close search results when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSearchResults(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // Menu items based on role
    const getMenuItems = () => {
        const studentMenu = [
            { name: 'แดชบอร์ด', icon: LayoutDashboard, path: '/student' },
            { name: 'จองห้องประชุม', icon: BookOpen, path: '/student/booking' },
            { name: 'การจองของฉัน', icon: ClipboardList, path: '/student/my-bookings' },
            { name: 'ปฏิทิน', icon: CalendarDays, path: '/student/calendar' },
        ]

        const teacherMenu = [
            { name: 'แดชบอร์ด', icon: LayoutDashboard, path: '/teacher' },
            { name: 'จองห้อง', icon: BookOpen, path: '/teacher/booking' },
            { name: 'การจองของฉัน', icon: ClipboardList, path: '/teacher/my-bookings' },
            { name: 'ปฏิทิน', icon: CalendarDays, path: '/teacher/calendar' },
        ]

        const adminMenu = [
            { name: 'แดชบอร์ด', icon: LayoutDashboard, path: '/admin' },
            { name: 'จองห้อง', icon: BookOpen, path: '/admin/booking' },
            { name: 'จัดการคำขอจอง', icon: ClipboardList, path: '/admin/bookings' },
            { name: 'จัดการห้อง', icon: DoorOpen, path: '/admin/rooms' },
            { name: 'จัดการผู้ใช้', icon: Users, path: '/admin/users' },
        ]

        switch (role) {
            case 'student': return studentMenu
            case 'teacher': return teacherMenu
            case 'admin': return adminMenu
            default: return []
        }
    }

    const getRoleLabel = () => {
        switch (role) {
            case 'student': return 'นักศึกษา'
            case 'teacher': return 'อาจารย์'
            case 'admin': return 'ผู้ดูแลระบบ'
            default: return ''
        }
    }

    const getRoleBadgeColor = () => {
        switch (role) {
            case 'student': return 'bg-blue-100 text-blue-700'
            case 'teacher': return 'bg-emerald-100 text-emerald-700'
            case 'admin': return 'bg-purple-100 text-purple-700'
            default: return 'bg-gray-100 text-gray-700'
        }
    }

    const handleLogout = () => {
        authApi.logout()
        navigate('/auth/login')
    }

    const menuItems = getMenuItems()
    const userName = user?.name || 'ผู้ใช้'
    const userEmail = user?.email || ''
    const userInitial = userName.charAt(0).toUpperCase()

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed top-0 left-0 z-50 h-full w-72 bg-white border-r border-gray-100 shadow-xl
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:shadow-none
      `}>
                {/* Logo */}
                <div className="h-20 flex items-center justify-between px-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30">
                            <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <span className="text-xl font-bold text-gray-800">Room</span>
                            <span className="text-xl font-bold text-primary-600">Book</span>
                        </div>
                    </div>
                    <button
                        className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="p-4 flex-1 overflow-y-auto">
                    <p className="px-4 mb-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        เมนูหลัก
                    </p>
                    <ul className="space-y-1">
                        {menuItems.map((item) => (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    end={item.path === `/${role}`}
                                    className={({ isActive }) => `
                    flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
                    ${isActive
                                            ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30'
                                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                        }
                  `}
                                    onClick={() => setSidebarOpen(false)}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span>{item.name}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* User Info at Bottom */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100 bg-white">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {userInitial}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-800 truncate">{userName}</p>
                            <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${getRoleBadgeColor()}`}>
                                {getRoleLabel()}
                            </span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="lg:ml-72">
                {/* Top Navbar */}
                <header className="sticky top-0 z-30 h-20 bg-white/80 backdrop-blur-lg border-b border-gray-100">
                    <div className="h-full px-6 flex items-center justify-between">
                        {/* Mobile Menu Button */}
                        <button
                            className="lg:hidden p-2 hover:bg-gray-100 rounded-xl"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu className="w-6 h-6 text-gray-600" />
                        </button>

                        {/* Search Bar */}
                        <div className="hidden md:flex items-center flex-1 max-w-md mx-8" ref={searchRef}>
                            <div className="relative w-full">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="ค้นหาห้อง..."
                                    value={searchQuery}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    onFocus={() => searchQuery.length >= 2 && setShowSearchResults(true)}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-100 border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition-all"
                                />

                                {/* Search Results Dropdown */}
                                {showSearchResults && searchResults.length > 0 && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-scale-in">
                                        <p className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase">ผลการค้นหา</p>
                                        {searchResults.map((room) => (
                                            <button
                                                key={room.id}
                                                onClick={() => handleRoomClick(room)}
                                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                                            >
                                                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                                                    <DoorOpen className="w-5 h-5 text-primary-600" />
                                                </div>
                                                <div className="flex-1 text-left">
                                                    <p className="font-medium text-gray-800">{room.name}</p>
                                                    <p className="text-xs text-gray-500 flex items-center gap-1">
                                                        <MapPin className="w-3 h-3" />
                                                        {room.building} • {room.capacity} คน
                                                    </p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {showSearchResults && searchQuery.length >= 2 && searchResults.length === 0 && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 p-4 z-50">
                                        <p className="text-center text-gray-500 text-sm">ไม่พบห้องที่ค้นหา</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Actions */}
                        <div className="flex items-center gap-3">
                            {/* Notifications */}
                            <div className="relative">
                                <button
                                    className="relative p-3 hover:bg-gray-100 rounded-xl transition-colors"
                                    onClick={() => setNotificationOpen(!notificationOpen)}
                                >
                                    <Bell className="w-5 h-5 text-gray-600" />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-2 right-2 w-5 h-5 bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white">
                                            {unreadCount > 9 ? '9+' : unreadCount}
                                        </span>
                                    )}
                                </button>

                                {/* Notification Dropdown */}
                                {notificationOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setNotificationOpen(false)} />
                                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 animate-scale-in overflow-hidden">
                                            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                                                <h3 className="font-semibold text-gray-800">การแจ้งเตือน</h3>
                                                {unreadCount > 0 && (
                                                    <button
                                                        onClick={markAllAsRead}
                                                        className="text-xs text-primary-600 hover:text-primary-700"
                                                    >
                                                        อ่านทั้งหมด
                                                    </button>
                                                )}
                                            </div>
                                            <div className="max-h-80 overflow-y-auto">
                                                {notifications.length === 0 ? (
                                                    <div className="p-6 text-center text-gray-500">
                                                        <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                                        <p className="text-sm">ไม่มีการแจ้งเตือน</p>
                                                    </div>
                                                ) : (
                                                    notifications.map((notification) => (
                                                        <div
                                                            key={notification.id}
                                                            onClick={() => markAsRead(notification.id)}
                                                            className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${!notification.read ? 'bg-primary-50/50' : ''
                                                                }`}
                                                        >
                                                            <div className="flex items-start gap-3">
                                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${notification.type === 'approved'
                                                                        ? 'bg-emerald-100'
                                                                        : 'bg-red-100'
                                                                    }`}>
                                                                    {notification.type === 'approved'
                                                                        ? <CheckCircle className="w-4 h-4 text-emerald-600" />
                                                                        : <XCircle className="w-4 h-4 text-red-600" />
                                                                    }
                                                                </div>
                                                                <div className="flex-1">
                                                                    <p className="text-sm font-medium text-gray-800">
                                                                        {notification.type === 'approved'
                                                                            ? 'การจองได้รับการอนุมัติ'
                                                                            : 'การจองถูกปฏิเสธ'
                                                                        }
                                                                    </p>
                                                                    <p className="text-xs text-gray-500 mt-0.5">
                                                                        {notification.room} • {notification.date}
                                                                    </p>
                                                                    <p className="text-xs text-gray-400">
                                                                        {notification.time}
                                                                    </p>
                                                                </div>
                                                                {!notification.read && (
                                                                    <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
                                                <button
                                                    onClick={() => {
                                                        setNotificationOpen(false)
                                                        navigate(`/${role}/my-bookings`)
                                                    }}
                                                    className="w-full text-center text-sm text-primary-600 hover:text-primary-700 font-medium"
                                                >
                                                    ดูการจองทั้งหมด
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* User Dropdown */}
                            <div className="relative">
                                <button
                                    className="flex items-center gap-3 p-2 pr-4 hover:bg-gray-100 rounded-xl transition-colors"
                                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                                >
                                    <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                        {userInitial}
                                    </div>
                                    <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                                </button>

                                {/* Dropdown Menu */}
                                {userMenuOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                                        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-scale-in">
                                            <div className="px-4 py-3 border-b border-gray-100">
                                                <p className="text-sm font-semibold text-gray-800">{userName}</p>
                                                <p className="text-xs text-gray-500">{userEmail}</p>
                                            </div>
                                            <div className="py-1">
                                                <button
                                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                                                    onClick={() => {
                                                        setUserMenuOpen(false)
                                                        navigate(`/${role}/profile`)
                                                    }}
                                                >
                                                    <User className="w-4 h-4" />
                                                    <span>โปรไฟล์</span>
                                                </button>
                                                <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                                                    <Settings className="w-4 h-4" />
                                                    <span>ตั้งค่า</span>
                                                </button>
                                            </div>
                                            <div className="border-t border-gray-100 pt-1">
                                                <button
                                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                                                    onClick={handleLogout}
                                                >
                                                    <LogOut className="w-4 h-4" />
                                                    <span>ออกจากระบบ</span>
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default DashboardLayout
