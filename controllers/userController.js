const db = require('../db');

// Fetch all system administrator emails
exports.getAdminEmail = async (req, res) => {
    try {
        const [rows] = await db.execute(
            "SELECT email FROM users WHERE role = 'admin' AND email IS NOT NULL"
        );

        if (rows.length === 0) {
            return res.json({ adminEmail: 'fallback@example.com' });
        }

        const emails = rows.map(row => row.email).join(';');
        res.json({ adminEmail: emails });
    } catch (err) {
        console.error("Database error fetching admin emails:", err);
        res.status(500).json({ msg: 'Server Error: Unable to fetch admin emails.' });
    }
};