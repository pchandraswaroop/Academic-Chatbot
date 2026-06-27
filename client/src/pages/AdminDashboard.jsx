import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Database, FileText, Users, Plus, Edit2, Trash2 } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('kb'); // kb, logs, students
  const [kbEntries, setKbEntries] = useState([]);
  const [logs, setLogs] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ category: '', question: '', answer: '', keywords: '' });
  const [studentForm, setStudentForm] = useState({ username: '', password: '' });
  const [studentError, setStudentError] = useState('');
  const [studentSuccess, setStudentSuccess] = useState('');
  const [submittingStudent, setSubmittingStudent] = useState(false);

  useEffect(() => {
    if (activeTab === 'kb') {
      fetchKB();
    } else if (activeTab === 'logs') {
      fetchLogs();
    } else {
      fetchStudents();
    }
  }, [activeTab]);

  const fetchKB = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/admin/kb');
      setKbEntries(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/admin/logs');
      setLogs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/admin/students');
      setStudents(res.data);
    } catch (err) {
      console.error(err);
      setStudentError('Unable to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (entry = null) => {
    if (entry) {
      setEditingId(entry._id);
      setFormData({
        category: entry.category,
        question: entry.question,
        answer: entry.answer,
        keywords: entry.keywords.join(', ')
      });
    } else {
      setEditingId(null);
      setFormData({ category: '', question: '', answer: '', keywords: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      keywords: formData.keywords.split(',').map(k => k.trim()).filter(k => k)
    };

    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/admin/update/${editingId}`, payload);
      } else {
        await axios.post('http://localhost:5000/admin/add', payload);
      }
      setShowModal(false);
      fetchKB();
    } catch (err) {
      console.error(err);
      alert('Error saving entry');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      try {
        await axios.delete(`http://localhost:5000/admin/delete/${id}`);
        fetchKB();
      } catch (err) {
        console.error(err);
        alert('Error deleting entry');
      }
    }
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setStudentError('');
    setStudentSuccess('');

    if (!studentForm.username.trim() || !studentForm.password.trim()) {
      setStudentError('Username and password are required');
      return;
    }

    setSubmittingStudent(true);
    try {
      await axios.post('http://localhost:5000/admin/students', {
        username: studentForm.username.trim(),
        password: studentForm.password
      });
      setStudentSuccess('Student account created successfully');
      setStudentForm({ username: '', password: '' });
      fetchStudents();
    } catch (err) {
      const message = err.response?.data?.message || 'Error creating student account';
      setStudentError(message);
    } finally {
      setSubmittingStudent(false);
    }
  };

  return (
    <div className="admin-layout">
      <div className="admin-sidebar">
        <div className="admin-brand">
          <h2>Admin Panel</h2>
        </div>
        <nav className="admin-nav">
          <button 
            className={`nav-item ${activeTab === 'kb' ? 'active' : ''}`}
            onClick={() => setActiveTab('kb')}
          >
            <Database size={18} /> Knowledge Base
          </button>
          <button 
            className={`nav-item ${activeTab === 'logs' ? 'active' : ''}`}
            onClick={() => setActiveTab('logs')}
          >
            <FileText size={18} /> Query Logs
          </button>
          <button 
            className={`nav-item ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => setActiveTab('students')}
          >
            <Users size={18} /> Student Accounts
          </button>
        </nav>
        <div className="admin-bottom">
          <button className="logout-btn" onClick={logout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </div>

      <div className="admin-main">
        <div className="admin-header">
          <h1>
            {activeTab === 'kb' && 'Knowledge Base Management'}
            {activeTab === 'logs' && 'Student Query Logs'}
            {activeTab === 'students' && 'Student Registration'}
          </h1>
          {activeTab === 'kb' && (
            <button className="btn btn-primary" onClick={() => handleOpenModal()}>
              <Plus size={18} /> Add Entry
            </button>
          )}
        </div>

        <div className="admin-content">
          {loading ? (
            <div className="loading-state">Loading...</div>
          ) : (
            <div className="table-container">
              {activeTab === 'kb' ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Question</th>
                      <th>Keywords</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kbEntries.map(entry => (
                      <tr key={entry._id}>
                        <td><span className="badge">{entry.category}</span></td>
                        <td className="truncate-text" title={entry.question}>{entry.question}</td>
                        <td className="truncate-text" title={entry.keywords.join(', ')}>{entry.keywords.join(', ')}</td>
                        <td>
                          <div className="action-buttons">
                            <button className="action-btn edit" onClick={() => handleOpenModal(entry)}><Edit2 size={16} /></button>
                            <button className="action-btn delete" onClick={() => handleDelete(entry._id)}><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {kbEntries.length === 0 && (
                      <tr><td colSpan="4" className="text-center">No entries found.</td></tr>
                    )}
                  </tbody>
                </table>
              ) : activeTab === 'logs' ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Query</th>
                      <th>Response</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map(log => (
                      <tr key={log._id}>
                        <td><strong>{log.username}</strong></td>
                        <td className="truncate-text" title={log.query}>{log.query}</td>
                        <td className="truncate-text" title={log.response}>{log.response}</td>
                        <td className="text-muted">{new Date(log.timestamp).toLocaleString()}</td>
                      </tr>
                    ))}
                    {logs.length === 0 && (
                      <tr><td colSpan="4" className="text-center">No query logs found.</td></tr>
                    )}
                  </tbody>
                </table>
              ) : (
                <div className="student-section">
                  <form onSubmit={handleStudentSubmit} className="student-form-card">
                    <h3>Create Student Login</h3>
                    <p>Add a new student account that can sign in from the login page.</p>

                    {studentError && <div className="status-alert error">{studentError}</div>}
                    {studentSuccess && <div className="status-alert success">{studentSuccess}</div>}

                    <div className="form-group">
                      <label>Username</label>
                      <input
                        type="text"
                        value={studentForm.username}
                        onChange={(e) => setStudentForm({ ...studentForm, username: e.target.value })}
                        placeholder="e.g. student2"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Password</label>
                      <input
                        type="password"
                        value={studentForm.password}
                        onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                        placeholder="Set a password"
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={submittingStudent}>
                      {submittingStudent ? 'Creating...' : 'Create Student'}
                    </button>
                  </form>

                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Username</th>
                          <th>Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map((student) => (
                          <tr key={student._id}>
                            <td><strong>{student.username}</strong></td>
                            <td><span className="badge">{student.role}</span></td>
                          </tr>
                        ))}
                        {students.length === 0 && (
                          <tr><td colSpan="2" className="text-center">No student accounts found.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-slide-up">
            <h2>{editingId ? 'Edit Entry' : 'Add New Entry'}</h2>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Category</label>
                <input 
                  type="text" 
                  value={formData.category} 
                  onChange={(e) => setFormData({...formData, category: e.target.value})} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Question</label>
                <input 
                  type="text" 
                  value={formData.question} 
                  onChange={(e) => setFormData({...formData, question: e.target.value})} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Answer</label>
                <textarea 
                  value={formData.answer} 
                  onChange={(e) => setFormData({...formData, answer: e.target.value})} 
                  required 
                  rows={4}
                />
              </div>
              <div className="form-group">
                <label>Keywords (comma separated)</label>
                <input 
                  type="text" 
                  value={formData.keywords} 
                  onChange={(e) => setFormData({...formData, keywords: e.target.value})} 
                  required 
                  placeholder="e.g. syllabus, unit 1, topics"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
