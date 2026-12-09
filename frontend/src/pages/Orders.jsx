import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    CircleCheck,
    Clock3,
    Package,
    PackageSearch,
    ShoppingBag,
    Truck,
} from 'lucide-react';
import apiService from '../services/api';
import BackButton from '../components/BackButton';
import PageLoading from '../components/PageLoading';
import { formatPrice } from '../utils/price';
import '../style/orders.css';

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

const getCreatedTime = (order) => {
    const time = new Date(order.createdAt).getTime();
    return Number.isNaN(time) ? 0 : time;
};

const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Date unavailable';
    return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(date);
};

const orderStatusLabel = (status) => ({
    pending: 'Processing',
    processing: 'Processing',
    shipped: 'On the way',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    returned: 'Returned',
    refunded: 'Refunded',
}[status] || status || 'Processing');

const statusClass = (status) => `orders-status-${String(status || 'pending').toLowerCase()}`;

const Orders = () => {
    const user = useSelector((state) => state.auth.user);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    useEffect(() => {
        let isMounted = true;

        const fetchOrders = async () => {
            if (!user?._id) {
                setError('Your account session is unavailable. Please sign in again.');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError('');
                const data = await apiService.getMyOrders(user._id);
                if (!Array.isArray(data)) {
                    throw new Error('The server returned an invalid orders response.');
                }
                if (isMounted) setOrders(data);
            } catch (err) {
                if (isMounted) setError(err.message || 'Unable to load your orders.');
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchOrders();
        return () => { isMounted = false; };
    }, [user?._id]);

    const sortedOrders = useMemo(
        () => [...orders].sort((a, b) => getCreatedTime(b) - getCreatedTime(a)),
        [orders]
    );
    const totalPages = Math.ceil(sortedOrders.length / pageSize);
    const pageOrders = sortedOrders.slice((page - 1) * pageSize, page * pageSize);
    const totalSpent = orders.reduce((total, order) => total + (order.totalAmount || 0), 0);
    const activeOrders = orders.filter((order) => ['pending', 'processing', 'shipped'].includes(order.status)).length;

    if (loading) {
        return (
            <main className="orders-page">
                <PageLoading className="page-loading--full" message="Loading your orders..." />
            </main>
        );
    }

    return (
        <main className="orders-page">
            <div className="orders-container">
                <header className="orders-hero">
                    <div className="orders-hero-copy">
                        <div className="orders-breadcrumb">
                            <span>Account</span><ChevronRight size={13} /><strong>My orders</strong>
                            <BackButton to="/account" label="Back to account" />
                        </div>
                        <p className="orders-eyebrow">Your GoCart archive</p>
                        <h1>Good things<br /><em>are on their way.</em></h1>
                        <p className="orders-intro">Every pair, every delivery, all in one place. Pick up where your next favorite began.</p>
                    </div>
                    <div className="orders-hero-art" aria-hidden="true">
                        <span className="orders-art-orbit orders-art-orbit-one" />
                        <span className="orders-art-orbit orders-art-orbit-two" />
                        <ShoppingBag className="orders-art-bag" strokeWidth={1.1} />
                        <span className="orders-art-stamp">GO<br />CART</span>
                        <span className="orders-art-caption">MADE FOR<br />THE EVERYDAY</span>
                    </div>
                </header>

                <section className="orders-overview" aria-label="Order summary">
                    <div className="orders-stat">
                        <span className="orders-stat-icon"><Package size={18} /></span>
                        <div><span className="orders-stat-label">Total orders</span><strong>{loading ? '—' : orders.length}</strong></div>
                    </div>
                    <div className="orders-stat">
                        <span className="orders-stat-icon orders-stat-icon-orange"><Clock3 size={18} /></span>
                        <div><span className="orders-stat-label">In progress</span><strong>{loading ? '—' : activeOrders}</strong></div>
                    </div>
                    <div className="orders-stat">
                        <span className="orders-stat-icon orders-stat-icon-highlight"><CircleCheck size={18} /></span>
                        <div><span className="orders-stat-label">Total spent</span><strong>{loading ? '—' : formatPrice(totalSpent)}</strong></div>
                    </div>
                </section>

                <section className="orders-content" aria-labelledby="orders-list-heading">
                    <div className="orders-content-heading">
                        <div>
                            <p className="orders-eyebrow">The good stuff</p>
                            <h2 id="orders-list-heading">Your orders<span>.</span></h2>
                        </div>
                        {!loading && !error && orders.length > 0 && (
                            <span className="orders-count">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span>
                        )}
                    </div>

                    {!loading && error && (
                        <div className="orders-message orders-message-error" role="alert">
                            <span className="orders-loading-mark"><PackageSearch size={23} /></span>
                            <h3>We couldn’t load your orders</h3>
                            <p>{error}</p>
                        </div>
                    )}

                    {!loading && !error && orders.length === 0 && (
                        <div className="orders-message orders-empty">
                            <span className="orders-empty-icon"><PackageSearch size={31} /></span>
                            <p className="orders-eyebrow">A fresh start</p>
                            <h3>Your next favorite is out there.</h3>
                            <p>Once you place an order, we’ll keep all the details right here.</p>
                            <Link to="/products" className="orders-shop-link">Explore the collection <ArrowRight size={16} /></Link>
                        </div>
                    )}

                    {!loading && !error && pageOrders.length > 0 && (
                        <div className="orders-list">
                            {pageOrders.map((order, index) => {
                                const items = order.items || [];
                                const firstItem = items[0]?.product;
                                const firstName = firstItem?.name || 'GoCart order';
                                const extraCount = items.length - 1;
                                const itemSummary = items.length === 1
                                    ? firstName
                                    : `${firstName}${extraCount > 0 ? ` + ${extraCount} ${extraCount === 1 ? 'item' : 'items'}` : ''}`;
                                const orderNumber = String(order._id || '').slice(-8).toUpperCase();

                                return (
                                    <article className="orders-card" key={order._id} style={{ '--card-index': index }}>
                                        <div className="orders-card-visual">
                                            {items.slice(0, 3).map((item, itemIndex) => (
                                                <span className={`orders-card-thumb orders-card-thumb-${itemIndex + 1}`} key={`${order._id}-${itemIndex}`}>
                                                    {item.product?.imageUrl
                                                        ? <img src={item.product.imageUrl} alt="" />
                                                        : <ShoppingBag size={24} />}
                                                </span>
                                            ))}
                                            {items.length > 3 && <span className="orders-card-more">+{items.length - 3}</span>}
                                        </div>
                                        <div className="orders-card-main">
                                            <div className="orders-card-topline">
                                                <span className="orders-card-number">ORDER / {orderNumber}</span>
                                                <span className={`orders-status-badge ${statusClass(order.status)}`}>
                                                    {order.status === 'shipped' ? <Truck size={13} /> : order.status === 'delivered' ? <CircleCheck size={13} /> : <Clock3 size={13} />}
                                                    {orderStatusLabel(order.status)}
                                                </span>
                                            </div>
                                            <h3>{itemSummary}</h3>
                                            <div className="orders-card-meta">
                                                <span><CalendarDays size={14} /> {formatDate(order.createdAt)}</span>
                                                <span>{items.length} {items.length === 1 ? 'item' : 'items'}</span>
                                            </div>
                                        </div>
                                        <div className="orders-card-total">
                                            <span>Order total</span>
                                            <strong>{formatPrice(order.totalAmount)}</strong>
                                        </div>
                                        <Link to={`/orders/${order._id}`} className="orders-card-link" aria-label={`View order ${orderNumber}`}>
                                            <span>View order</span><ArrowRight size={17} />
                                        </Link>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {!loading && !error && totalPages > 0 && sortedOrders.length > 0 && (
                        <footer className="orders-pagination">
                            <p>
                                Showing <strong>{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, sortedOrders.length)}</strong> of {sortedOrders.length}
                            </p>
                            <div className="orders-pagination-actions">
                                <label>
                                    <span className="sr-only">Orders per page</span>
                                    <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>
                                        {PAGE_SIZE_OPTIONS.map((size) => <option value={size} key={size}>{size} / page</option>)}
                                    </select>
                                </label>
                                <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} aria-label="Previous page">
                                    <ChevronLeft size={17} />
                                </button>
                                <span className="orders-page-count">{page} <i>/</i> {totalPages}</span>
                                <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page === totalPages} aria-label="Next page">
                                    <ChevronRight size={17} />
                                </button>
                            </div>
                        </footer>
                    )}
                </section>
            </div>
        </main>
    );
};

export default Orders;
