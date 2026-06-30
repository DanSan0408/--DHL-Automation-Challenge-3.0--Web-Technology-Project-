import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import dhlLogo from '../../assets/dhl_logo.png';

const Login = () => {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setError('');
        try {
            const payload = {
                username: formData.username.trim(),
                password: formData.password,
            };

            const res = await axios.post('http://localhost:5000/api/auth/login', payload);
            localStorage.setItem('token', res.data.token);
            alert('Login Successful! Token saved.');
            navigate('/dashboard'); // Will uncomment next
        } catch (err) {
            setError(err.response?.data?.msg || 'An error occurred during login.');
        }
    };

    return (
        <div className="login-container">
            <div className="login-shell">
                <section className="login-visual" aria-hidden="true">
                    <div className="login-visual__overlay" />
                    <div className="login-visual__logo-container">
                        <img src={dhlLogo} alt="DHL" className="login-visual__logo" />
                    </div>
                    <div className="login-visual__content">
                        <span className="eyebrow login-eyebrow">DHL Internal Platform</span>
                        <h1>Incident operations, secured and centralized.</h1>
                        <p>
                            Manage incident intake, review, and publishing from a single enterprise workspace built for logistics teams.
                        </p>
                        <div className="login-visual__metrics">
                            <div>
                                <strong>24/7</strong>
                                <span>Operations visibility</span>
                            </div>
                            <div>
                                <strong>JWT</strong>
                                <span>Secure access control</span>
                            </div>
                            <div>
                                <strong>Audit</strong>
                                <span>Status history tracking</span>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="login-card">
                    <div className="login-header">
                        <span className="login-brand">DHL</span>
                        <h2>Sign In</h2>
                        <p>Internal Incident Management System</p>
                    </div>
                    {error && <div className="error-badge">{error}</div>}
                    <form className="login-form" onSubmit={onSubmit}>
                        <div className="input-group">
                            <label htmlFor="username">Username</label>
                            <input
                                id="username"
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={onChange}
                                autoComplete="username"
                                placeholder="Enter your username"
                                required
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={onChange}
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                required
                            />
                        </div>
                        <button type="submit" className="login-btn">Log In</button>
                    </form>
                </section>
            </div>
        </div>
    );
};

export default Login;