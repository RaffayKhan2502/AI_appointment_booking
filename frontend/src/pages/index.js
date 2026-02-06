import { useState, useEffect } from 'react';
import Auth from '../components/Auth';
import ChatBox from '../components/ChatBox';

export default function Home() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <div>
            <main>
                {!user ? (
                    <Auth onLogin={setUser} />
                ) : (
                    <ChatBox user={user} onLogout={handleLogout} />
                )}
            </main>
            <style jsx global>{`
        body { font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif; margin: 0; padding: 0; }
        * { box-sizing: border-box; }
      `}</style>
        </div>
    );
}
