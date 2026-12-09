import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
    ArrowRight,
    BadgeCheck,
    Check,
    CircleUserRound,
    LogOut,
    Mail,
    Package,
    ShieldCheck,
    ShoppingBag,
} from 'lucide-react';
import { logout } from '../redux/authSlice';
import ConfirmModal from '../components/ConfirmModal';
import BackButton from '../components/BackButton';
import '../style/account.css';

const Account = () => {
    const user = useSelector((state) => state.auth.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogout = () => {
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        dispatch(logout());
        setShowLogoutModal(false);
        navigate('/login');
    };

    const isAdmin = user?.role === 'admin';
    const initials = (user?.name || 'GoCart')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');

    return (
        <main className="account-page">
            <div className="account-shell">
                <nav className="account-topbar" aria-label="Account navigation">
                    <BackButton to="/" label="Back to shop" />
                    <span className="account-topbar-label"><CircleUserRound size={15} /> Member space</span>
                </nav>

                <div className="account-grid">
                    <section className="account-profile-card" aria-label="Profile details">
                        <div className="account-identity">
                            <div className="account-avatar" aria-hidden="true">{initials}</div>
                            <div className="account-identity-copy">
                                <h3>{user?.name || 'GoCart member'}</h3>
                                <p>{user?.email || 'Email unavailable'}</p>
                            </div>
                            <span className={`account-role ${isAdmin ? 'account-role-admin' : ''}`}>
                                {isAdmin ? 'Admin' : 'Member'}
                            </span>
                        </div>

                        <div className="account-details">
                            <div className="account-detail-row">
                                <span className="account-detail-icon"><CircleUserRound size={17} /></span>
                                <div>
                                    <span className="account-detail-label">Account type</span>
                                    <strong>{isAdmin ? 'Administrator' : 'Customer'}</strong>
                                </div>
                            </div>
                            <div className="account-detail-row">
                                <span className={`account-detail-icon ${user?.verified ? 'account-detail-icon-success' : 'account-detail-icon-warn'}`}>
                                    {user?.verified ? <BadgeCheck size={17} /> : <Mail size={17} />}
                                </span>
                                <div>
                                    <span className="account-detail-label">Email address</span>
                                    <strong>{user?.email || 'Not available'}</strong>
                                </div>
                                <span className={`account-verified ${user?.verified ? 'is-verified' : 'is-unverified'}`}>
                                    {user?.verified ? <><Check size={13} /> Verified</> : 'Action needed'}
                                </span>
                            </div>
                        </div>

                        {!user?.verified && (
                            <div className="account-verify-callout">
                                <div className="account-verify-icon"><ShieldCheck size={19} /></div>
                                <div>
                                    <strong>Finish setting up your account</strong>
                                    <p>Verify your email to unlock checkout and keep your account secure.</p>
                                </div>
                                <Link to="/verify-otp" aria-label="Verify your email">
                                    <ArrowRight size={17} />
                                </Link>
                            </div>
                        )}
                    </section>

                    <aside className="account-actions-card" aria-label="Account links">
                        <Link to="/orders" className="account-action">
                            <span className="account-action-icon"><Package size={18} /></span>
                            <span className="account-action-copy">
                                <strong>Orders & tracking</strong>
                                <small>See your latest deliveries</small>
                            </span>
                            <ArrowRight size={17} className="account-action-arrow" />
                        </Link>

                        <Link to="/products" className="account-action">
                            <span className="account-action-icon account-action-icon-orange"><ShoppingBag size={18} /></span>
                            <span className="account-action-copy">
                                <strong>Explore the shop</strong>
                                <small>Find something made for you</small>
                            </span>
                            <ArrowRight size={17} className="account-action-arrow" />
                        </Link>

                        <button type="button" className="account-logout" onClick={handleLogout}>
                            <LogOut size={17} />
                            <span>Sign out</span>
                            <ArrowRight size={16} />
                        </button>
                    </aside>
                </div>

                <footer className="account-footer-note">
                    <ShieldCheck size={15} />
                    <span>Your account details are kept private and secure.</span>
                </footer>
            </div>
            <ConfirmModal
                isOpen={showLogoutModal}
                title="Sign out of GoCart?"
                message="Are you sure you want to sign out of your account?"
                confirmText="Sign out"
                cancelText="Stay signed in"
                confirmVariant="danger"
                icon={<LogOut size={25} />}
                iconBg="#fff0e6"
                iconColor="#ff6b00"
                onConfirm={confirmLogout}
                onCancel={() => setShowLogoutModal(false)}
            />
        </main>
    );
};

export default Account;
