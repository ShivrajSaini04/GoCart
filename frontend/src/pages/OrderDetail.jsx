import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    BadgeCheck,
    Check,
    ChevronRight,
    CreditCard,
    FileDown,
    MapPin,
    PackageCheck,
    RotateCcw,
    ShoppingBag,
    Truck,
    XCircle,
} from 'lucide-react';

import apiService from '../services/api';
import { formatPrice } from '../utils/price';
import { addToCart } from '../redux/cartSlice';
import BackButton from '../components/BackButton';
import ConfirmModal from '../components/ConfirmModal';
import PageLoading from '../components/PageLoading';
import '../style/orderDetail.css';

const RETURN_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

const STATUS_STEPS = [
    { key: 'pending', label: 'Confirmed', icon: ShoppingBag },
    { key: 'shipped', label: 'Shipped', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: PackageCheck },
];

const getStatusIndex = (status) => {
    const index = STATUS_STEPS.findIndex((step) => step.key === status);
    return index >= 0 ? index : 0;
};

const formatDate = (value, includeTime = false) =>
    new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    }).format(new Date(value));

const OrderDetail = () => {
    const { orderId } = useParams();
    const user = useSelector((state) => state.auth.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [confirmAction, setConfirmAction] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const loadOrder = async () => {
            if (!user?._id) {
                setError('Please sign in to view this order.');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError('');
                const data = await apiService.getOrderDetail(user._id, orderId);
                if (isMounted) setOrder(data);
            } catch (err) {
                if (isMounted) setError(err.message || 'This order could not be loaded.');
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        loadOrder();
        return () => { isMounted = false; };
    }, [orderId, user?._id]);

    if (loading) {
        return (
            <main className="order-detail-page">
                <PageLoading className="page-loading--full" message="Opening your order..." />
            </main>
        );
    }

    if (error || !order) {
        return (
            <main className="order-detail-page">
                <div className="order-detail-status order-detail-status-error">
                    <PackageCheck size={38} />
                    <h1>Order unavailable</h1>
                    <p>{error || 'We could not find this order.'}</p>
                    <BackButton to="/orders" label="Back to orders" />
                </div>
            </main>
        );
    }

    const items = order.items || [];
    const currentStatusIndex = getStatusIndex(order.status);
    const subtotal = items.reduce(
        (sum, item) => sum + (item.price || item.product?.price || 0) * (item.quantity || 1),
        0
    );
    const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 49;
    const isOnlinePayment = Boolean(order.paymentId);
    const paymentMethodLabel = order.paymentMethod
        ? ({
            online: 'Online payment',
            razorpay: 'Online payment',
            cod: 'Cash on delivery',
        }[String(order.paymentMethod).toLowerCase()] || order.paymentMethod)
        : isOnlinePayment ? 'Online payment' : 'Cash on delivery';
    const paymentStatusLabel = order.paymentStatus
        ? order.paymentStatus
        : isOnlinePayment ? 'Paid' : 'Pending';
    const isPaymentSettled = /paid|complete|success/i.test(String(paymentStatusLabel));
    const createdTime = new Date(order.createdAt).getTime();
    const isWithinReturnWindow = Number.isFinite(createdTime)
        && Date.now() >= createdTime
        && Date.now() - createdTime <= RETURN_WINDOW_MS;

    const handleInvoiceClick = async () => {
        setActionError('');
        try {
            const { downloadOrderInvoice } = await import('../utils/invoice');
            downloadOrderInvoice({ order, user, subtotal, shipping, paymentMethodLabel, paymentStatusLabel, formatDate });
        } catch (err) {
            setActionError(err.message || "We couldn't generate the invoice. Please try again.");
        }
    };

    const handleOrderAction = async () => {
        setActionLoading(true);
        setActionError('');
        try {
            const response = confirmAction === 'cancel'
                ? await apiService.cancelOrder(order._id)
                : await apiService.requestOrderReturn(order._id);
            setOrder((current) => ({ ...current, ...response.order }));
            setConfirmAction('');
        } catch (err) {
            setActionError(err.message || 'We could not update this order.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleReorder = () => {
        if (items.some((item) => !item.product || typeof item.product === 'string')) {
            setActionError('Some products from this order are no longer available.');
            return;
        }

        items.forEach((item) => {
            const product = item.product;
            dispatch(addToCart({
                _id: product._id,
                name: product.name,
                price: item.price ?? product.price,
                imageUrl: product.imageUrl,
                size: item.size && item.size !== 'default' ? item.size : undefined,
                quantity: item.quantity || 1,
            }));
        });
        navigate('/cart');
    };

    return (
        <main className="order-detail-page">
            <div className="order-detail-shell">
                <div className="order-detail-topbar">
                    <BackButton to="/orders" label="Back to orders" />
                    <span className="order-detail-breadcrumb">
                        Account <ChevronRight size={13} /> Order #{String(order._id).slice(-8).toUpperCase()}
                    </span>
                </div>

                <header className="order-detail-header">
                    <div>
                        <p className="order-detail-eyebrow">{order.status === 'cancelled' ? 'Order update' : 'Purchase complete'}</p>
                        <h1>Order #{String(order._id).slice(-8).toUpperCase()}</h1>
                        <p className="order-detail-date">Placed on {formatDate(order.createdAt, true)}</p>
                    </div>
                    <span className={`order-detail-status-pill status-${order.status || 'pending'}`}>
                        {order.status || 'pending'}
                    </span>
                </header>

                <div className="order-detail-layout">
                    <div className="order-detail-main">
                        <section className="order-detail-card order-detail-tracking" aria-labelledby="tracking-title">
                            <div className="order-detail-card-heading">
                                <div>
                                    <p className="order-detail-section-kicker">Delivery progress</p>
                                    <h2 id="tracking-title">
                                        {order.status === 'cancelled'
                                            ? 'This order was cancelled'
                                            : order.returnStatus
                                                ? 'Your return request is being reviewed'
                                                : order.status === 'delivered'
                                                    ? 'Your order has arrived'
                                                    : order.status === 'shipped' ? 'On the way to you' : 'We’re preparing your order'}
                                    </h2>
                                </div>
                                {order.status === 'shipped' && <span className="order-detail-truck"><Truck size={20} /></span>}
                            </div>

                            {order.status === 'cancelled' ? (
                                <div className="order-detail-outcome order-detail-outcome-cancelled">
                                    <XCircle size={20} />
                                    <div><strong>Order cancelled</strong><span>This order will not be shipped.</span></div>
                                </div>
                            ) : (
                                <ol className="order-detail-timeline">
                                    {STATUS_STEPS.map((step, index) => {
                                        const Icon = step.icon;
                                        const isComplete = index <= currentStatusIndex;
                                        const isCurrent = index === currentStatusIndex;
                                        return (
                                            <li key={step.key} className={`${isComplete ? 'is-complete' : ''} ${isCurrent ? 'is-current' : ''}`}>
                                                <span className="timeline-node">
                                                    {isComplete && index < currentStatusIndex ? <Check size={15} /> : <Icon size={16} />}
                                                </span>
                                                <span className="timeline-label">{step.label}</span>
                                            </li>
                                        );
                                    })}
                                </ol>
                            )}
                            {order.returnStatus && (
                                <div className="order-detail-return-status" role="status">
                                    <RotateCcw size={18} />
                                    <div>
                                        <strong>Return status</strong>
                                        <span>{order.returnStatus.charAt(0).toUpperCase() + order.returnStatus.slice(1)}</span>
                                    </div>
                                </div>
                            )}
                        </section>

                        {(order.status === 'pending'
                            || order.status === 'cancelled'
                            || order.status === 'delivered') && (
                            <section className="order-detail-card order-detail-actions" aria-label="Order actions">
                                {order.status === 'delivered' && (
                                    <button type="button" className="order-detail-action-button order-detail-invoice-button" onClick={handleInvoiceClick}>
                                        <FileDown size={17} /> Download invoice
                                    </button>
                                )}
                                {order.status === 'pending' && (
                                    <button type="button" className="order-detail-action-button order-detail-action-danger" onClick={() => setConfirmAction('cancel')}>
                                        <XCircle size={17} /> Cancel order
                                    </button>
                                )}
                                {order.status === 'cancelled' && (
                                    <button type="button" className="order-detail-action-button" onClick={handleReorder}>
                                        <RotateCcw size={17} /> Reorder
                                    </button>
                                )}
                                {order.status === 'delivered' && isWithinReturnWindow && !order.returnStatus && (
                                    <button type="button" className="order-detail-action-button" onClick={() => setConfirmAction('return')}>
                                        <RotateCcw size={17} /> Request return
                                    </button>
                                )}
                                {actionError && <p className="order-detail-action-error" role="alert">{actionError}</p>}
                            </section>
                        )}

                        <section className="order-detail-card order-detail-products" aria-labelledby="items-title">
                            <div className="order-detail-card-heading">
                                <div>
                                    <p className="order-detail-section-kicker">In this order</p>
                                    <h2 id="items-title">{items.length} {items.length === 1 ? 'item' : 'items'}</h2>
                                </div>
                            </div>

                            <div className="order-detail-items">
                                {items.map((item, index) => {
                                    const product = item.product || {};
                                    const productId = typeof product === 'string' ? product : product._id;
                                    const name = product.name || 'GoCart product';
                                    const image = product.imageUrl;
                                    const linePrice = (item.price || product.price || 0) * (item.quantity || 1);

                                    return (
                                        <article className="order-detail-item" key={`${productId || name}-${index}`}>
                                            {productId ? (
                                                <Link to={`/products/${productId}`} className="order-detail-item-image">
                                                    {image ? <img src={image} alt={name} /> : <ShoppingBag size={28} />}
                                                </Link>
                                            ) : (
                                                <div className="order-detail-item-image"><ShoppingBag size={28} /></div>
                                            )}
                                            <div className="order-detail-item-info">
                                                <p className="order-detail-item-category">{product.category || 'Sneakers'}</p>
                                                <h3>{name}</h3>
                                                <p>Qty {item.quantity || 1}</p>
                                            </div>
                                            <strong className="order-detail-item-price">{formatPrice(linePrice)}</strong>
                                        </article>
                                    );
                                })}
                            </div>
                        </section>
                    </div>

                    <aside className="order-detail-sidebar">
                        <section className="order-detail-card order-detail-summary">
                            <p className="order-detail-section-kicker">Payment summary</p>
                            <dl>
                                <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
                                <div><dt>Delivery</dt><dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd></div>
                                <div className="order-detail-total"><dt>Total</dt><dd>{formatPrice(order.totalAmount)}</dd></div>
                            </dl>
                            <div className="order-detail-payment-details">
                                <div>
                                    <dt><CreditCard size={15} /> Payment method</dt>
                                    <dd>{paymentMethodLabel}</dd>
                                </div>
                                <div>
                                    <dt><BadgeCheck size={15} /> Payment status</dt>
                                    <dd className={isPaymentSettled ? 'payment-status-paid' : 'payment-status-due'}>
                                        {paymentStatusLabel}
                                    </dd>
                                </div>
                            </div>
                            {order.paymentId && (
                                <p className="order-detail-payment-id">
                                    <span>Payment ID</span>
                                    {order.paymentId}
                                </p>
                            )}
                        </section>

                        <section className="order-detail-card order-detail-address">
                            <p className="order-detail-section-kicker">Delivery address</p>
                            {order.address ? (
                                <address>
                                    <MapPin size={18} />
                                    <div>
                                        <strong>{order.address.fullname}</strong>
                                        <span>{order.address.street}</span>
                                        <span>{order.address.city}, {order.address.postalCode}</span>
                                        <span>{order.address.country}</span>
                                        {order.address.phoneNumber && <span>Phone: {order.address.phoneNumber}</span>}
                                    </div>
                                </address>
                            ) : (
                                <p>Address unavailable</p>
                            )}
                        </section>
                    </aside>
                </div>
            </div>
            <ConfirmModal
                isOpen={Boolean(confirmAction)}
                title={confirmAction === 'cancel' ? 'Cancel this order?' : 'Request a return?'}
                message={confirmAction === 'cancel'
                    ? 'This order will be cancelled and cannot be shipped.'
                    : 'We’ll record your return request as pending for review.'}
                confirmText={confirmAction === 'cancel' ? 'Cancel order' : 'Request return'}
                cancelText="Keep order"
                icon={confirmAction === 'cancel' ? <XCircle size={25} /> : <RotateCcw size={25} />}
                iconBg={confirmAction === 'cancel' ? '#fff0f0' : '#fff0e6'}
                iconColor={confirmAction === 'cancel' ? '#dc2626' : '#ff6b00'}
                confirmVariant={confirmAction === 'cancel' ? 'danger' : 'primary'}
                loading={actionLoading}
                onConfirm={handleOrderAction}
                onCancel={() => setConfirmAction('')}
            />
        </main>
    );
};

export default OrderDetail;