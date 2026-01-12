const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, adminOnly } = require('../middleware/auth');

// Get bookings with filters
router.get('/', authenticateToken, async (req, res) => {
    try {
        const { user_id, room_id, status, date, my_bookings } = req.query;
        let query = `
            SELECT b.*, 
                   u.name as user_name, u.email as user_email, u.role as user_role,
                   r.name as room_name, r.building, r.type as room_type, r.image_url as room_image,
                   a.name as approved_by_name
            FROM bookings b
            JOIN users u ON b.user_id = u.id
            JOIN rooms r ON b.room_id = r.id
            LEFT JOIN users a ON b.approved_by = a.id
            WHERE 1=1
        `;
        const params = [];
        let paramIndex = 1;

        // If my_bookings flag is set, filter by current user
        if (my_bookings === 'true') {
            query += ` AND b.user_id = $${paramIndex++}`;
            params.push(req.user.id);
        } else if (user_id) {
            query += ` AND b.user_id = $${paramIndex++}`;
            params.push(user_id);
        }

        if (room_id) {
            query += ` AND b.room_id = $${paramIndex++}`;
            params.push(room_id);
        }
        if (status) {
            query += ` AND b.status = $${paramIndex++}`;
            params.push(status);
        }
        if (date) {
            query += ` AND b.booking_date = $${paramIndex++}`;
            params.push(date);
        }

        query += ' ORDER BY b.booking_date DESC, b.start_time';

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get bookings for a specific room and date (for conflict checking) - public
router.get('/room/:roomId/date/:date', async (req, res) => {
    try {
        const { roomId, date } = req.params;
        const result = await pool.query(`
            SELECT b.id, b.start_time, b.end_time, b.status, u.name as booked_by
            FROM bookings b
            JOIN users u ON b.user_id = u.id
            WHERE b.room_id = $1 AND b.booking_date = $2 AND b.status = 'approved'
            ORDER BY b.start_time
        `, [roomId, date]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get pending bookings (admin only)
router.get('/pending', authenticateToken, adminOnly, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT b.*, 
                   u.name as user_name, u.email as user_email, u.role as user_role,
                   r.name as room_name, r.building, r.type as room_type, r.image_url as room_image
            FROM bookings b
            JOIN users u ON b.user_id = u.id
            JOIN rooms r ON b.room_id = r.id
            WHERE b.status = 'pending'
            ORDER BY b.created_at ASC
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create booking
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { room_id, booking_date, start_time, end_time, purpose } = req.body;
        const user_id = req.user.id;

        // Check for conflicting bookings
        const conflictCheck = await pool.query(`
            SELECT id FROM bookings 
            WHERE room_id = $1 AND booking_date = $2 
            AND status IN ('pending', 'approved')
            AND (start_time < $4 AND end_time > $3)
        `, [room_id, booking_date, start_time, end_time]);

        if (conflictCheck.rows.length > 0) {
            return res.status(409).json({
                error: 'ช่วงเวลาที่เลือกทับซ้อนกับการจองที่มีอยู่แล้ว'
            });
        }

        // Check if user is admin (auto-approve)
        const isAdmin = req.user.role === 'admin';

        const result = await pool.query(`
            INSERT INTO bookings (user_id, room_id, booking_date, start_time, end_time, purpose, status, approved_by)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *
        `, [
            user_id,
            room_id,
            booking_date,
            start_time,
            end_time,
            purpose,
            isAdmin ? 'approved' : 'pending',
            isAdmin ? user_id : null
        ]);

        // Get full booking details
        const fullBooking = await pool.query(`
            SELECT b.*, r.name as room_name, r.building
            FROM bookings b
            JOIN rooms r ON b.room_id = r.id
            WHERE b.id = $1
        `, [result.rows[0].id]);

        res.status(201).json({
            message: isAdmin ? 'จองห้องสำเร็จ (อนุมัติอัตโนมัติ)' : 'ส่งคำขอจองเรียบร้อย รอการอนุมัติ',
            booking: fullBooking.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update booking status (approve/reject) - admin only
router.patch('/:id/status', authenticateToken, adminOnly, async (req, res) => {
    try {
        const { id } = req.params;
        const { status, rejection_reason } = req.body;

        const result = await pool.query(`
            UPDATE bookings 
            SET status = $1, approved_by = $2, rejection_reason = $3, updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING *
        `, [status, req.user.id, rejection_reason, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        res.json({
            message: status === 'approved' ? 'อนุมัติการจองเรียบร้อย' : 'ปฏิเสธการจองเรียบร้อย',
            booking: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Cancel booking (own booking only)
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        // Check if booking belongs to user or user is admin
        const booking = await pool.query('SELECT user_id FROM bookings WHERE id = $1', [id]);

        if (booking.rows.length === 0) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        if (booking.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to cancel this booking' });
        }

        const result = await pool.query(`
            UPDATE bookings SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *
        `, [id]);

        res.json({ message: 'ยกเลิกการจองเรียบร้อย', booking: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
