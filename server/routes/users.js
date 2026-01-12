const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, adminOnly } = require('../middleware/auth');

// Get all users (admin only)
router.get('/', authenticateToken, adminOnly, async (req, res) => {
    try {
        const { role } = req.query;
        let query = `
            SELECT id, email, name, phone, role, student_id, employee_id, 
                   faculty, department, is_active, created_at
            FROM users
        `;
        const params = [];

        if (role) {
            query += ' WHERE role = $1';
            params.push(role);
        }

        query += ' ORDER BY created_at DESC';

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get user by ID (admin only)
router.get('/:id', authenticateToken, adminOnly, async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT id, email, name, phone, role, student_id, employee_id, 
                   faculty, department, is_active, created_at
            FROM users WHERE id = $1
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update user (admin only)
router.put('/:id', authenticateToken, adminOnly, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, role, faculty, department, is_active } = req.body;

        const result = await pool.query(`
            UPDATE users 
            SET name = COALESCE($1, name),
                phone = COALESCE($2, phone),
                role = COALESCE($3, role),
                faculty = COALESCE($4, faculty),
                department = COALESCE($5, department),
                is_active = COALESCE($6, is_active),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $7
            RETURNING id, email, name, phone, role, is_active
        `, [name, phone, role, faculty, department, is_active, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete user (admin only - soft delete)
router.delete('/:id', authenticateToken, adminOnly, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'UPDATE users SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ message: 'User deactivated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
