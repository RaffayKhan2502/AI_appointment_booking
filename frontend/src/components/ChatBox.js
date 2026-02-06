import { useState, useEffect, useRef } from 'react';
import { sendMessage, getHistory } from '../utils/api';

export default function ChatBox({ user, onLogout }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [sessionId, setSessionId] = useState(null);
    const bottomRef = useRef(null);

    // Load session or create new one (client-side simple ID for now, or null to let backend create)
    // Actually backend creates it and returns it. We should store it.
    useEffect(() => {
        const storedSession = localStorage.getItem('sessionId');
        if (storedSession) {
            setSessionId(storedSession);
            loadHistory(storedSession);
        }
    }, []);

    const loadHistory = async (id) => {
        try {
            const res = await getHistory(id);
            setMessages(res.data);
        } catch (err) {
            console.error(err);
        }
    }

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { sender: 'user', message: input, created_at: new Date().toISOString() };
        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const res = await sendMessage(input, sessionId);
            const botMsg = { sender: 'bot', message: res.data.response, created_at: new Date().toISOString() };

            setMessages((prev) => [...prev, botMsg]);

            if (res.data.sessionId && !sessionId) {
                setSessionId(res.data.sessionId);
                localStorage.setItem('sessionId', res.data.sessionId);
            }

            if (res.data.action === 'BOOK_APPOINTMENT') {
                alert('Appointment Confirmed!'); // Simple feedback
            }

        } catch (err) {
            console.error(err);
            setMessages((prev) => [...prev, { sender: 'bot', message: 'Error connecting to server.' }]);
        } finally {
            setLoading(false);
            bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div className="chat-interface">
            <header>
                <h3>Welcome, {user.name}</h3>
                <button onClick={onLogout}>Logout</button>
            </header>

            <div className="messages">
                {messages.map((msg, i) => (
                    <div key={i} className={`message ${msg.sender}`}>
                        <span className="text">{msg.message}</span>
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="input-area">
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    disabled={loading}
                />
                <button type="submit" disabled={loading}>Send</button>
            </form>

            <style jsx>{`
        .chat-interface { max-width: 600px; margin: 20px auto; border: 1px solid #ddd; height: 80vh; display: flex; flex-direction: column; }
        header { padding: 10px; border-bottom: 1px solid #ddd; display: flex; justify-content: space-between; align-items: center; background: #f5f5f5; }
        .messages { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 10px; }
        .message { max-width: 80%; padding: 10px; border-radius: 10px; }
        .message.user { align-self: flex-end; background: #0070f3; color: white; }
        .message.bot { align-self: flex-start; background: #eaeaea; color: black; }
        .input-area { padding: 10px; border-top: 1px solid #ddd; display: flex; gap: 10px; }
        input { flex: 1; padding: 10px; border: 1px solid #ccc; border-radius: 5px; }
        button { padding: 10px 20px; background: #0070f3; color: white; border: none; border-radius: 5px; cursor: pointer; }
        button:disabled { background: #ccc; }
      `}</style>
        </div>
    );
}
