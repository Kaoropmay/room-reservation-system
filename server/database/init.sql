-- =============================================
-- Room Booking System - Database Schema
-- PostgreSQL
-- =============================================

-- Create ENUM types
CREATE TYPE user_role AS ENUM ('student', 'teacher', 'admin');
CREATE TYPE room_type AS ENUM ('lecture', 'lab', 'meeting');
CREATE TYPE booking_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');

-- =============================================
-- Users Table
-- =============================================
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role user_role NOT NULL DEFAULT 'student',
    
    -- Student specific
    student_id VARCHAR(50),
    
    -- Teacher/Admin specific
    employee_id VARCHAR(50),
    position VARCHAR(100),
    office VARCHAR(100),
    
    -- Common
    faculty VARCHAR(100),
    department VARCHAR(100),
    profile_image VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Rooms Table
-- =============================================
CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    building VARCHAR(100) NOT NULL,
    floor VARCHAR(20),
    capacity INTEGER NOT NULL,
    type room_type NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Room Facilities Table
-- =============================================
CREATE TABLE room_facilities (
    id SERIAL PRIMARY KEY,
    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    facility_name VARCHAR(100) NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Bookings Table
-- =============================================
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    purpose TEXT,
    status booking_status NOT NULL DEFAULT 'pending',
    approved_by INTEGER REFERENCES users(id),
    rejection_reason TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Uploads Table (for file management)
-- =============================================
CREATE TABLE uploads (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size INTEGER NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    upload_type VARCHAR(50) NOT NULL DEFAULT 'room_image',
    uploaded_by INTEGER REFERENCES users(id),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Indexes (created after all tables)
-- =============================================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_rooms_type ON rooms(type);
CREATE INDEX idx_rooms_building ON rooms(building);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_room ON bookings(room_id);
CREATE INDEX idx_bookings_date ON bookings(booking_date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_room_date ON bookings(room_id, booking_date);
CREATE INDEX idx_uploads_filename ON uploads(filename);
CREATE INDEX idx_uploads_type ON uploads(upload_type);

-- =============================================
-- Seed Data - Users
-- =============================================
-- Password: password123 (hashed with bcrypt)
INSERT INTO users (email, password, name, phone, role, student_id, faculty, department) VALUES
('student1@example.com', '$2b$10$rQZ8K.Ks8x9vY5Q6mF8X7OrL3kJ4nG2hM1wR9tYuIoPzXcVbNaS6e', 'สมชาย ใจดี', '081-234-5678', 'student', '64010001', 'วิศวกรรมศาสตร์', 'วิศวกรรมคอมพิวเตอร์'),
('student2@example.com', '$2b$10$rQZ8K.Ks8x9vY5Q6mF8X7OrL3kJ4nG2hM1wR9tYuIoPzXcVbNaS6e', 'สมหญิง รักเรียน', '082-345-6789', 'student', '64010002', 'วิศวกรรมศาสตร์', 'วิศวกรรมไฟฟ้า');

INSERT INTO users (email, password, name, phone, role, employee_id, position, faculty, department, office) VALUES
('teacher1@example.com', '$2b$10$rQZ8K.Ks8x9vY5Q6mF8X7OrL3kJ4nG2hM1wR9tYuIoPzXcVbNaS6e', 'ดร.วิชัย ปัญญาดี', '083-456-7890', 'teacher', 'T-001', 'อาจารย์', 'วิศวกรรมศาสตร์', 'วิศวกรรมคอมพิวเตอร์', 'C305'),
('teacher2@example.com', '$2b$10$rQZ8K.Ks8x9vY5Q6mF8X7OrL3kJ4nG2hM1wR9tYuIoPzXcVbNaS6e', 'ผศ.ดร.ศรีพร สุขใจ', '084-567-8901', 'teacher', 'T-002', 'ผู้ช่วยศาสตราจารย์', 'วิศวกรรมศาสตร์', 'วิศวกรรมไฟฟ้า', 'C306');

INSERT INTO users (email, password, name, phone, role, employee_id, position) VALUES
('admin@example.com', '$2b$10$rQZ8K.Ks8x9vY5Q6mF8X7OrL3kJ4nG2hM1wR9tYuIoPzXcVbNaS6e', 'ผู้ดูแลระบบ', '085-678-9012', 'admin', 'A-001', 'System Administrator');

-- =============================================
-- Seed Data - Rooms
-- =============================================
-- Lecture Rooms
INSERT INTO rooms (name, building, floor, capacity, type, description, image_url) VALUES
('ห้องเรียน C301', 'อาคาร C', '3', 40, 'lecture', 'ห้องเรียนขนาดกลาง เหมาะสำหรับการบรรยาย', 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=400'),
('ห้องเรียน C302', 'อาคาร C', '3', 35, 'lecture', 'ห้องเรียนขนาดกลาง', 'https://images.unsplash.com/photo-1562774053-701939374585?w=400'),
('ห้องเรียน C401', 'อาคาร C', '4', 50, 'lecture', 'ห้องเรียนขนาดใหญ่', 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=400');

-- Lab Rooms
INSERT INTO rooms (name, building, floor, capacity, type, description, image_url) VALUES
('ห้อง Lab 201', 'อาคาร B', '2', 30, 'lab', 'ห้องปฏิบัติการคอมพิวเตอร์', 'https://images.unsplash.com/photo-1516542076529-1ea3854896f2?w=400'),
('ห้อง Lab 202', 'อาคาร B', '2', 25, 'lab', 'ห้องปฏิบัติการคอมพิวเตอร์ พร้อมเครื่องพิมพ์', 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=400');

-- Meeting Rooms
INSERT INTO rooms (name, building, floor, capacity, type, description, image_url) VALUES
('ห้องประชุม A101', 'อาคาร A', '1', 10, 'meeting', 'ห้องประชุมขนาดเล็ก', 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400'),
('ห้องประชุม A102', 'อาคาร A', '1', 15, 'meeting', 'ห้องประชุมขนาดกลาง พร้อมระบบ Video Conference', 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=400'),
('ห้องประชุม B201', 'อาคาร B', '2', 20, 'meeting', 'ห้องประชุมใหญ่', 'https://images.unsplash.com/photo-1497215842964-222b430dc094?w=400'),
('ห้องประชุม B202', 'อาคาร B', '2', 6, 'meeting', 'ห้องประชุมเล็กสำหรับทำงานกลุ่ม', 'https://images.unsplash.com/photo-1577412647305-991150c7d163?w=400');

-- =============================================
-- Seed Data - Room Facilities
-- =============================================
-- Lecture Room C301 facilities
INSERT INTO room_facilities (room_id, facility_name) VALUES
(1, 'projector'), (1, 'whiteboard'), (1, 'wifi'), (1, 'aircon');

-- Lecture Room C302 facilities
INSERT INTO room_facilities (room_id, facility_name) VALUES
(2, 'projector'), (2, 'wifi'), (2, 'aircon');

-- Lecture Room C401 facilities
INSERT INTO room_facilities (room_id, facility_name) VALUES
(3, 'projector'), (3, 'whiteboard'), (3, 'wifi'), (3, 'aircon'), (3, 'microphone');

-- Lab 201 facilities
INSERT INTO room_facilities (room_id, facility_name) VALUES
(4, 'computer'), (4, 'projector'), (4, 'wifi'), (4, 'aircon');

-- Lab 202 facilities
INSERT INTO room_facilities (room_id, facility_name) VALUES
(5, 'computer'), (5, 'projector'), (5, 'wifi'), (5, 'aircon'), (5, 'printer');

-- Meeting Room A101 facilities
INSERT INTO room_facilities (room_id, facility_name) VALUES
(6, 'projector'), (6, 'whiteboard'), (6, 'wifi'), (6, 'aircon');

-- Meeting Room A102 facilities
INSERT INTO room_facilities (room_id, facility_name) VALUES
(7, 'projector'), (7, 'wifi'), (7, 'aircon'), (7, 'videoconf');

-- Meeting Room B201 facilities
INSERT INTO room_facilities (room_id, facility_name) VALUES
(8, 'projector'), (8, 'whiteboard'), (8, 'wifi'), (8, 'aircon'), (8, 'videoconf');

-- Meeting Room B202 facilities
INSERT INTO room_facilities (room_id, facility_name) VALUES
(9, 'whiteboard'), (9, 'wifi'), (9, 'aircon');

-- =============================================
-- Seed Data - Sample Bookings
-- =============================================
INSERT INTO bookings (user_id, room_id, booking_date, start_time, end_time, purpose, status, approved_by) VALUES
(1, 6, CURRENT_DATE, '09:00', '10:30', 'ประชุมกลุ่มทำโปรเจค', 'approved', 5),
(1, 6, CURRENT_DATE, '13:00', '15:00', 'ติวหนังสือ', 'pending', NULL),
(2, 7, CURRENT_DATE + 1, '10:00', '12:00', 'ประชุมชมรม', 'approved', 5),
(3, 1, CURRENT_DATE, '08:00', '10:00', 'สอนวิชา Data Structure', 'approved', 5),
(3, 4, CURRENT_DATE + 1, '13:00', '16:00', 'สอนปฏิบัติการ Programming', 'approved', 5),
(4, 2, CURRENT_DATE, '13:00', '15:00', 'สอนวิชา Circuit Analysis', 'approved', 5);

-- =============================================
-- Functions & Triggers
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at
    BEFORE UPDATE ON rooms
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- Done!
-- =============================================
