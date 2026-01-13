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

```bash
docker compose up -d
```

🚀 Backend (Server)

เข้าไปที่โฟลเดอร์ server

cd server


ติดตั้ง dependencies

npm install


รัน server ในโหมด development

npm run dev


💻 Frontend (Client)

เข้าไปที่โฟลเดอร์ client

cd client


ติดตั้ง dependencies

npm install


รัน frontend ในโหมด development

npm run dev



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
