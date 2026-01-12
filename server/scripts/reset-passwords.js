// Script to generate correct password hash and update users
const bcrypt = require('bcryptjs');
const { pool } = require('./config/database');

async function resetPasswords() {
    try {
        const password = 'password123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        console.log('Generated hash for "password123":', hashedPassword);

        // Update all users with the new password hash
        const result = await pool.query(
            'UPDATE users SET password = $1 RETURNING id, email, name, role',
            [hashedPassword]
        );

        console.log('\nUpdated users:');
        result.rows.forEach(user => {
            console.log(`  - ${user.email} (${user.role})`);
        });

        console.log('\n✅ All passwords reset to: password123');
        console.log('\nYou can now login with:');
        console.log('  Email: admin@example.com');
        console.log('  Password: password123');

        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

resetPasswords();
