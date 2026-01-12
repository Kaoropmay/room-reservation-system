import { Outlet } from 'react-router-dom'
import { Building2 } from 'lucide-react'

const AuthLayout = () => {
    return (
        <div className="min-h-screen flex">
            {/* Left Side - Hero Section */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary-400 rounded-full blur-3xl"></div>
                </div>

                {/* Content */}
                <div className="relative z-10 flex flex-col justify-center px-16 text-white">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                            <Building2 className="w-8 h-8" />
                        </div>
                        <span className="text-2xl font-bold">RoomBook</span>
                    </div>

                    <h1 className="text-5xl font-extrabold mb-6 leading-tight">
                        ระบบจองห้อง<br />
                        <span className="text-secondary-300">สำหรับสถานศึกษา</span>
                    </h1>

                    <p className="text-xl text-white/80 mb-10 leading-relaxed">
                        จัดการการจองห้องเรียน ห้องปฏิบัติการ และห้องประชุม<br />
                        อย่างมีประสิทธิภาพ ง่าย และสะดวก
                    </p>

                    <div className="space-y-4">
                        {[
                            'จองห้องได้ตลอด 24 ชั่วโมง',
                            'ดูปฏิทินห้องว่างแบบเรียลไทม์',
                            'ระบบอนุมัติอัตโนมัติ',
                            'รายงานสถิติการใช้งาน'
                        ].map((feature, index) => (
                            <div key={index} className="flex items-center gap-3">
                                <div className="w-6 h-6 bg-secondary-400 rounded-full flex items-center justify-center">
                                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <span className="text-lg">{feature}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Side - Auth Form */}
            <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 bg-gray-50">
                <div className="w-full max-w-md">
                    <Outlet />
                </div>

                {/* Footer */}
                <p className="mt-8 text-sm text-gray-500">
                    © 2026 RoomBook System. All rights reserved.
                </p>
            </div>
        </div>
    )
}

export default AuthLayout
