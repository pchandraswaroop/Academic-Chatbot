import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Shield } from 'lucide-react';
import './Login.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(username, password);
    } catch (err) {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo-icon"><Shield size={32} /></div>
          <h2>Academic Portal</h2>
          <p>Sign in to your account</p>
        </div>
        
        {error && <div className="error-alert">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label>Username</label>
            <div className="input-wrapper">
              <User className="input-icon" size={18} />
              <input 
                type="text" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                placeholder="Enter username"
                required 
              />
            </div>
          </div>
          
          <div className="input-group">
            <label>Password</label>
            <div className="input-wrapper">
              <Shield className="input-icon" size={18} />
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="Enter password"
                required 
              />
            </div>
          </div>

          <button type="submit" className="login-btn">Sign In</button>
        </form>
        
        <div className="login-footer">
          Use <b>student1</b> or <b>admin</b> to login. Default pass: <b>student123</b> / <b>admin123</b>
        </div>
      </div>
    </div>
  );
};

export default Login;
