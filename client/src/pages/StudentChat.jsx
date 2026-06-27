import React, { useState, useEffect, useRef, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Send, LogOut, MessageSquare, Menu, X } from 'lucide-react';
import './StudentChat.css';

const StudentChat = () => {
  const { user, logout } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/logs');
      setHistory(res.data);
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    const newQuery = query;
    setQuery('');
    
    // Add user message to UI immediately
    setMessages(prev => [...prev, { text: newQuery, sender: 'user' }]);

    try {
      const res = await axios.post('http://localhost:5000/ask', { query: newQuery });
      setMessages(prev => [...prev, { text: res.data.answer, sender: 'bot' }]);
      fetchHistory(); // Refresh history
    } catch (err) {
      setMessages(prev => [...prev, { text: 'Network Error. Could not connect to the server.', sender: 'bot', isError: true }]);
    }
  };

  const formatTime = (isoString) => {
    const d = new Date(isoString);
    return `${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <div className="chat-layout">
      {/* Sidebar for History */}
      <div className={`chat-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h3>Chat History</h3>
          <button className="icon-btn mobile-only" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <div className="history-list">
          {history.length === 0 ? (
            <div className="empty-history">No past conversations</div>
          ) : (
            history.map((log) => (
              <div key={log._id} className="history-item">
                <MessageSquare size={16} className="history-icon" />
                <div className="history-content">
                  <p className="history-query">{log.query}</p>
                  <span className="history-time">{formatTime(log.timestamp)}</span>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="sidebar-footer">
          <button onClick={logout} className="logout-btn">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="chat-main">
        <div className="chat-header">
          <button className="icon-btn mobile-only" onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          <div className="header-info">
            <h2>Academic Advisor</h2>
            <p className="status-indicator"><span className="status-dot"></span> Online</p>
          </div>
          <div className="user-profile">
            <div className="avatar">{user.username.charAt(0).toUpperCase()}</div>
          </div>
        </div>

        <div className="messages-container">
          {messages.length === 0 && (
            <div className="welcome-message">
              <h3>Hello, {user.username}!</h3>
              <p>Ask me anything about Software & Product Management coursework, syllabus, or exam schedules.</p>
            </div>
          )}
          
          {messages.map((msg, idx) => (
            <div key={idx} className={`message-wrapper ${msg.sender}`}>
              <div className={`message-bubble ${msg.isError ? 'error' : ''}`}>
                <p>{msg.text}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          <form onSubmit={handleSend} className="input-form">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type your question..."
            />
            <button type="submit" disabled={!query.trim()} className="send-btn">
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StudentChat;
