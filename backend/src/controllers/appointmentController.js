const db = require('../config/db');

exports.getAppointments = async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM appointments WHERE user_id = $1 ORDER BY start_time ASC',
            [req.userId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.createAppointment = async (req, res) => {
    const { start_time, end_time, reason } = req.body;
    try {
        const result = await db.query(
            'INSERT INTO appointments (user_id, start_time, end_time, reason) VALUES ($1, $2, $3, $4) RETURNING *',
            [req.userId, start_time, end_time, reason]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error" });
    }
};
