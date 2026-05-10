import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import echo from './echo';

const API = import.meta.env.VITE_API_URL;

// Attach socket ID to every axios request so toOthers() knows who to skip
axios.interceptors.request.use(config => {
  const socketId = echo.socketId();
  if (socketId) config.headers['X-Socket-ID'] = socketId;
  return config;
});

export default function App() {
  const [messages, setMessages] = useState([]);
  const [username, setUsername] = useState('');
  const [body, setBody]         = useState('');
  const [joined, setJoined]     = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!joined) return;

    // 1. Load message history via REST
    axios.get(`${API}/api/messages`).then(res => setMessages(res.data));

    // 2. Listen for new messages via WebSocket
    echo.channel('chatroom')
        .listen('.message.sent', (e) => {
          setMessages(prev => [...prev, e.message]);
        });

    return () => echo.leaveChannel('chatroom');
  }, [joined]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    // X-Socket-ID is automatically attached by the interceptor above
    const res = await axios.post(`${API}/api/messages`, { username, body });
    setMessages(prev => [...prev, res.data]);
    setBody('');
  };

  // --- Join screen ---
  if (!joined) return (
    <div className="min-h-screen bg-linear-to-br from-violet-50 to-indigo-100
                   flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">
          💬 Chatroom
        </h1>
        <p className="text-sm text-gray-400 mb-6">Choose a username to join</p>
        <input
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm
                    outline-hidden focus:ring-2 focus:ring-violet-400 mb-3"
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && username.trim() && setJoined(true)}
        />
        <button
          className="w-full bg-violet-600 hover:bg-violet-700 active:scale-95
                    text-white font-medium py-2.5 rounded-xl text-sm transition-all"
          onClick={() => username.trim() && setJoined(true)}
        >Join Chat</button>
      </div>
    </div>
  );

  // --- Chat screen ---
  return (
    <div className="flex flex-col h-screen bg-gray-50">

      <header className="bg-white border-b border-gray-100 px-5 py-3.5
                         flex items-center justify-between shadow-xs">
        <span className="font-semibold text-gray-900">💬 Chatroom</span>
        <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
          {username}
        </span>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map(msg => (
          <div key={msg.id}
               className={`flex flex-col
                 ${msg.username === username ? 'items-end' : 'items-start'}`}>
            <span className="text-[11px] text-gray-400 mb-1 px-1">
              {msg.username}
            </span>
            <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm
              ${msg.username === username
                ? 'bg-violet-600 text-white rounded-br-sm'
                : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm shadow-xs'
              }`}>
              {msg.body}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage}
            className="bg-white border-t border-gray-100 px-4 py-3 flex gap-2">
        <input
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm
                    outline-hidden focus:ring-2 focus:ring-violet-400"
          value={body}
          onChange={e => setBody(e.target.value)}
          placeholder="Type a message…"
          autoFocus
        />
        <button
          type="submit"
          className="bg-violet-600 hover:bg-violet-700 active:scale-95
                    text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all"
        >Send</button>
      </form>
    </div>
  );
}