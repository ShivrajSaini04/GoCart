import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, UserRound, X } from 'lucide-react';
import apiService from '../services/api';
import logo from '../assets/logo1.png';
import '../style/auth.css';

const Signup = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (event) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (form.password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        // if (form.password !== form.confirmPassword) {
        //     setError('Both passwords must match.');
        //     return;
        // }

        setSubmitting(true);

        try {
            await apiService.signup(form.name, form.email, form.password);
            navigate('/verify-otp', { replace: true, state: { email: form.email } });
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-card">
                <button
                    type="button"
                    className="auth-close"
                    onClick={() => navigate('/')}
                    aria-label="Close"
                >
                    <X size={16} />
                </button>
                <header className="auth-header">
                    <img src={logo} alt="GoCart Logo" className="auth-logo" />
                    <h1>Create your account</h1>
                    <p className="auth-subtitle">Sign up to track orders and check out faster.</p>
                </header>

                {error && <p className="auth-error">{error}</p>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label className="auth-field">
                        <span>Full name</span>
                        <div className="auth-input">
                            <UserRound size={18} />
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Your full name"
                                autoComplete="name"
                                required
                            />
                        </div>
                    </label>

                    <label className="auth-field">
                        <span>Email</span>
                        <div className="auth-input">
                            <Mail size={18} />
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                autoComplete="email"
                                required
                            />
                        </div>
                    </label>

                    <label className="auth-field">
                        <span>Password</span>
                        <div className="auth-input">
                            <Lock size={18} />
                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="At least 6 characters"
                                autoComplete="new-password"
                                required
                            />
                        </div>
                    </label>

                    {/* <label className="auth-field">
                        <span>Confirm password</span>
                        <div className="auth-input">
                            <Lock size={18} />
                            <input
                                type="password"
                                name="confirmPassword"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                placeholder="Repeat your password"
                                autoComplete="new-password"
                                required
                            />
                        </div>
                    </label> */}

                    <button type="submit" className="auth-submit" disabled={submitting}>
                        {submitting ? 'Creating account...' : 'Create account'}
                    </button>
                </form>

                <p className="auth-switch">
                    Already have an account? <Link to="/login">Log in</Link>
                </p>

                <p className="auth-terms">
                    By continuing, you agree to the{' '}
                    <Link to="/about">Terms &amp; Conditions</Link>{' '}
                    and{' '}
                    <Link to="/privacy-policy">Privacy Policy</Link>
                </p>
            </section>
        </main>
    );
};

export default Signup;
