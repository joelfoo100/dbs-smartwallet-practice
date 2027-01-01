// Part 1: State & Submit Logic
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault(); // Stops the browser from reloading the page
        setError('');
        try {
            const endpoint = isLogin ? '/auth/login' : '/auth/register';
            const payload = isLogin ? { email, password } : { fullName, email, password };
            const res = await api.post(endpoint, payload);

            localStorage.setItem('token', res.data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed.');
        }
    };

    // Part 2: Login / Register Form UI
    return (
        <div className="container" style={{ maxWidth: '420px', marginTop: '60px' }}>
            <div className="card">
                <h2 style={{ color: '#d9232e', marginTop: 0 }}>DBS SmartWallet</h2>
                <h3>{isLogin ? 'Sign In' : 'Create Account'}</h3>
                {error && <div className="alert error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <input
                            type="text"
                            placeholder="Full Name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                        />
                    )}
                    <input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button type="submit" style={{ width: '100%' }}>
                        {isLogin ? 'Login' : 'Register'}
                    </button>
                </form>

                <p style={{ marginTop: '14px', fontSize: '14px' }}>
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                    <button
                        className="secondary"
                        type="button"
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setError(''); // Clears old error when switching modes
                        }}
                    >
                        {isLogin ? 'Register' : 'Login'}
                    </button>
                </p>
            </div>
        </div>
    );
}