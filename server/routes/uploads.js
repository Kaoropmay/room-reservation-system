const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { authenticateToken, adminOnly } = require('../middleware/auth')
const { pool } = require('../config/database')

const router = express.Router()

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads/rooms')
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true })
}

// Configure multer for room image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir)
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        const ext = path.extname(file.originalname)
        cb(null, 'room-' + uniqueSuffix + ext)
    }
})

const fileFilter = (req, file, cb) => {
    // Accept only images
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true)
    } else {
        cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'), false)
    }
}

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
})

// Upload room image
router.post('/room-image', authenticateToken, adminOnly, upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file uploaded' })
        }

        const imageUrl = `/uploads/rooms/${req.file.filename}`

        // Save to database
        try {
            await pool.query(
                `INSERT INTO uploads (filename, original_name, mime_type, file_size, file_path, upload_type, uploaded_by)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [
                    req.file.filename,
                    req.file.originalname,
                    req.file.mimetype,
                    req.file.size,
                    imageUrl,
                    'room_image',
                    req.user.id
                ]
            )
        } catch (dbError) {
            console.error('Database error (uploads table may not exist yet):', dbError.message)
            // Continue even if DB insert fails - table might not exist yet
        }

        res.json({
            success: true,
            image_url: imageUrl,
            filename: req.file.filename,
            original_name: req.file.originalname,
            size: req.file.size
        })
    } catch (error) {
        console.error('Upload error:', error)
        res.status(500).json({ error: error.message })
    }
})

// Get all uploads
router.get('/', authenticateToken, adminOnly, async (req, res) => {
    try {
        const { type } = req.query
        let query = 'SELECT * FROM uploads'
        let params = []

        if (type) {
            query += ' WHERE upload_type = $1'
            params.push(type)
        }

        query += ' ORDER BY created_at DESC'

        const result = await pool.query(query, params)
        res.json(result.rows)
    } catch (error) {
        console.error('Get uploads error:', error)
        res.status(500).json({ error: error.message })
    }
})

// Delete room image
router.delete('/room-image/:filename', authenticateToken, adminOnly, async (req, res) => {
    try {
        const filePath = path.join(uploadsDir, req.params.filename)

        // Delete from database
        try {
            await pool.query('DELETE FROM uploads WHERE filename = $1', [req.params.filename])
        } catch (dbError) {
            console.error('Database delete error:', dbError.message)
        }

        // Delete file from disk
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath)
            res.json({ success: true, message: 'Image deleted' })
        } else {
            res.json({ success: true, message: 'Image record deleted (file not found on disk)' })
        }
    } catch (error) {
        console.error('Delete error:', error)
        res.status(500).json({ error: error.message })
    }
})

module.exports = router
