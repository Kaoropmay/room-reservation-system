<<<<<<< HEAD
# Room_reserve

ระบบจองห้อง (Room Reservation System)

---

## 📦 Requirements

โปรดติดตั้งเครื่องมือดังต่อไปนี้ก่อนเริ่มใช้งาน

- **Node.js** (แนะนำเวอร์ชัน LTS)
- **Docker**
- **DBEAVER** (ใช้สำหรับดูและจัดการ Database – PostgreSQL)

---

## 🐘 Database Setup

โปรเจกต์นี้ใช้ **PostgreSQL** โดยรันผ่าน Docker

1. ตรวจสอบให้แน่ใจว่า Docker กำลังทำงานอยู่
2. รันคำสั่งด้านล่างที่ root ของโปรเจกต์
แก้ไขไฟล์ .env.example -> .env ธรรมดา
```bash
docker compose up -d
```

🚀 Backend (Server)

เข้าไปที่โฟลเดอร์ server
```bash
cd server
```

ติดตั้ง dependencies
```bash
npm install
```

รัน server ในโหมด development
```bash
npm run dev
```

💻 Frontend (Client)
เข้าไปที่โฟลเดอร์ client
```bash
cd client
```

ติดตั้ง dependencies
```bash
npm install
```

รัน frontend ในโหมด development
```bash
npm run dev
```

```bash
📂 Project Structure (โดยสรุป)
Room_reserve
├── docker-compose.yml
├── server
│   ├── src
│   ├── package.json
│   └── ...
└── client
    ├── src
    ├── package.json
    └── ...
```
=======
# room-reservation-system
>>>>>>> 2418b93edffaf9f8d98291e59ccd51ce2d8615a1
