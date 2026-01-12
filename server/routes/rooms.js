const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, adminOnly } = require('../middleware/auth');

// Get all rooms (with optional type filter)
router.get('/', async (req, res) => {
    try {
        const { type, building, include_inactive } = req.query;
        let query = `
            SELECT r.*, 
                   COALESCE(json_agg(rf.facility_name) FILTER (WHERE rf.facility_name IS NOT NULL), '[]') as facilities
            FROM rooms r
            LEFT JOIN room_facilities rf ON r.id = rf.room_id
        `;

        const params = [];
        let paramIndex = 1;
        const conditions = [];

        // If include_inactive is not true, only show active rooms
        if (include_inactive !== 'true') {
            conditions.push('r.is_active = true');
        }

        if (type && type !== 'all') {
            conditions.push(`r.type = $${paramIndex++}`);
            params.push(type);
        }

        if (building) {
            conditions.push(`r.building = $${paramIndex++}`);
            params.push(building);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' GROUP BY r.id ORDER BY r.building, r.name';

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single room by ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT r.*, 
                   COALESCE(json_agg(rf.facility_name) FILTER (WHERE rf.facility_name IS NOT NULL), '[]') as facilities
            FROM rooms r
            LEFT JOIN room_facilities rf ON r.id = rf.room_id
            WHERE r.id = $1
            GROUP BY r.id
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create room (admin only)
router.post('/', authenticateToken, adminOnly, async (req, res) => {
    try {
        const { name, building, floor, capacity, type, description, image_url, facilities } = req.body;

        // Insert room
        const result = await pool.query(`
            INSERT INTO rooms (name, building, floor, capacity, type, description, image_url)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `, [name, building, floor, capacity, type, description, image_url]);

        const room = result.rows[0];

        // Insert facilities
        if (facilities && facilities.length > 0) {
            for (const facility of facilities) {
                await pool.query(
                    'INSERT INTO room_facilities (room_id, facility_name) VALUES ($1, $2)',
                    [room.id, facility]
                );
            }
        }

        res.status(201).json(room);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update room (admin only)
router.put('/:id', authenticateToken, adminOnly, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, building, floor, capacity, type, description, image_url, is_active, facilities } = req.body;

        const result = await pool.query(`
            UPDATE rooms 
            SET name = COALESCE($1, name),
                building = COALESCE($2, building),
                floor = COALESCE($3, floor),
                capacity = COALESCE($4, capacity),
                type = COALESCE($5, type),
                description = COALESCE($6, description),
                image_url = COALESCE($7, image_url),
                is_active = COALESCE($8, is_active),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $9
            RETURNING *
        `, [name, building, floor, capacity, type, description, image_url, is_active, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }

        // Update facilities if provided
        if (facilities) {
            await pool.query('DELETE FROM room_facilities WHERE room_id = $1', [id]);
            for (const facility of facilities) {
                await pool.query(
                    'INSERT INTO room_facilities (room_id, facility_name) VALUES ($1, $2)',
                    [id, facility]
                );
            }
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete room (admin only)
router.delete('/:id', authenticateToken, adminOnly, async (req, res) => {
    try {
        const { id } = req.params;

        // Soft delete by setting is_active to false
        const result = await pool.query(
            'UPDATE rooms SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }

        res.json({ message: 'Room deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
