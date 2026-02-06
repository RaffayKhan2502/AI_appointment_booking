const db = require('../config/db');
const axios = require('axios');

exports.getToken = (req, res) => {
    // For this simple implementation, we can just rely on the main JWT.
    // This endpoint might be used if we wanted a separate short-lived session token for the chat widget.
    // We'll return the existing user info to confirm session validity.
    res.json({ message: 'Token valid', userId: req.userId });
};

exports.sendMessage = async (req, res) => {
    const { message, sessionId } = req.body;
    const userId = req.userId;

    if (!message) {
        return res.status(400).json({ message: 'Message is required' });
    }

    try {
        // 1. Ensure Chat Session Exists
        let currentSessionId = sessionId;
        if (!currentSessionId) {
            const sessionResult = await db.query(
                'INSERT INTO chat_sessions (user_id) VALUES ($1) RETURNING id',
                [userId]
            );
            currentSessionId = sessionResult.rows[0].id;
        }

        // 2. Log User Message
        await db.query(
            'INSERT INTO chat_logs (session_id, sender, message) VALUES ($1, $2, $3)',
            [currentSessionId, 'user', message]
        );

        // 3. Call AI Service
        // Assuming Python service is running on port 8000
        // In a real env, URL would be env var
        const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000/process_message';

        let botResponse = "I'm having trouble connecting to my brain.";
        let actionToTake = null;

        try {
            // We pass user_id so AI service can look up context if needed
            const aiResponse = await axios.post(aiServiceUrl, {
                user_message: message,
                user_id: userId,
                session_id: currentSessionId
            });

            botResponse = aiResponse.data.bot_response;
            actionToTake = aiResponse.data.action_to_take;

        } catch (aiError) {
            console.error('AI Service Error:', aiError.message);
            botResponse = "I am currently offline (AI Service unreachable).";
        }

        // 4. Log Bot Response
        await db.query(
            'INSERT INTO chat_logs (session_id, sender, message) VALUES ($1, $2, $3)',
            [currentSessionId, 'bot', botResponse]
        );

        // 5. Handle Actions (e.g., if AI says "BOOK_APPOINTMENT", we might confirm here or expect AI to have handled it)
        // For this architecture, let's assume the AI service returns a standardized response 
        // and if there's a specific 'action' payload, the frontend might need it, or we simply return the text.

        res.json({
            response: botResponse,
            sessionId: currentSessionId,
            action: actionToTake
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error processing message' });
    }
};

exports.getHistory = async (req, res) => {
    const { sessionId } = req.query;
    if (!sessionId) return res.status(400).json({ message: "Session ID required" });

    try {
        const result = await db.query(
            'SELECT * FROM chat_logs WHERE session_id = $1 ORDER BY created_at ASC',
            [sessionId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error" });
    }
}
