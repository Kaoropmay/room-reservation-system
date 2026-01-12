-- =============================================
-- Room Booking System - Uploads Migration
-- =============================================

-- Create uploads table for managing uploaded files
CREATE TABLE IF NOT EXISTS uploads (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size INTEGER NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    upload_type VARCHAR(50) NOT NULL DEFAULT 'room_image', -- 'room_image', 'profile_image', etc.
    uploaded_by INTEGER REFERENCES users(id),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_uploads_filename ON uploads(filename);
CREATE INDEX IF NOT EXISTS idx_uploads_type ON uploads(upload_type);

-- Grant permissions if needed
-- GRANT ALL PRIVILEGES ON TABLE uploads TO room_booking_user;
-- GRANT USAGE, SELECT ON SEQUENCE uploads_id_seq TO room_booking_user;
