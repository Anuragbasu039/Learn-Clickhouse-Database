import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';

function FormPage() {
  const [username, setUsername] = useState('');
  const [action, setAction] = useState('');
  const navigate = useNavigate();

  const submitEvent = async () => {
    await fetch('http://localhost:3000/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, action }),
    });

    navigate('/messages'); // 👉 redirect
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>Submit Event</h2>

      <input
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <br /><br />

      <input
        placeholder="Action"
        value={action}
        onChange={(e) => setAction(e.target.value)}
      />
      <br /><br />

      <button onClick={submitEvent}>Submit</button>
    </div>
  );
}

function MessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:3000/messages')
      .then(res => res.json())
      .then(data => {
        setMessages(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading...</p>;

  return (
    <div style={{ padding: 40 }}>
      <h2>Stored Messages</h2>

      {messages.length === 0 && (
        <p>⚠️ No messages found</p>
      )}

      {messages.map((m, i) => (
        <div key={i} style={{ marginBottom: 10 }}>
          <strong>{m.username}</strong> → {m.action}
          <br />
          <small>{m.event_time}</small>
        </div>
      ))}
    </div>
  );
}


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<FormPage />} />
      <Route path="/messages" element={<MessagesPage />} />
    </Routes>
  );
}
