import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { removeFromCart, updateCartQuantity, clearCart } from '../redux/cartSlice';
import { formatPrice, getCartTotals, FREE_SHIPPING_ABOVE } from '../utils/price';
import ConfirmModal from '../components/ConfirmModal';
import BackButton from './BackButton';
import '../style/cart.css';

const Cart = () => {
    const cartItem = useSelector((state) => state.cart.cartItem);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [selectedKeys, setSelectedKeys] = useState([]);
    const [showClearModal, setShowClearModal] = useState(false);

    const cartKeyOf = (item) => item.cartKey || `${item._id}__${item.size || 'default'}`;
    const allKeys = cartItem.map(cartKeyOf);
    // Only explicitly selected items are included in the order
    const selectedItems = cartItem.filter((item) =>
        selectedKeys.includes(cartKeyOf(item))
    );

    // Check if any SELECTED item is missing size
    const selectedItemsWithoutSize = selectedItems.filter((item) => !item.size);
    const hasSelectedItemsWithoutSize = selectedItemsWithoutSize.length > 0;

    const { subtotal, shipping, total } = getCartTotals(selectedItems);

    const keyOf = (item) => item.cartKey || `${item._id}__${item.size || 'default'}`;

    const changeQuantity = (item, amount) => {
        dispatch(updateCartQuantity({ cartKey: keyOf(item), quantity: (item.quantity || 1) + amount }));
    };

    if (cartItem.length === 0) {
        return (
            <main className="cart-page">
                <div className="cart-empty-wrap">
                    <BackButton to="/products" label="Back to products" />
                    <div className="cart-empty">
                        <ShoppingBag size={42} />
                        <h1>Your cart is empty</h1>
                        <p>Browse the store and add the products you like.</p>
                        <Link to="/products" className="cart-primary-btn">Start shopping</Link>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="cart-page">
            <div className="cart-container">
                <header className="cart-header">
                    <div className="cart-title-group">
                        <BackButton to="/products" label="Back to products" />
                        <h1>Shopping cart</h1>
                    </div>
                    <button
                        type="button"
                        className="cart-clear-btn"
                        onClick={() => setShowClearModal(true)}
                    >
                        Clear cart
                    </button>
                </header>

                <div className="cart-layout">
                    <section className="cart-items">
                        {cartItem.map((item) => {
                            const key = cartKeyOf(item);
                            const isSelected = selectedKeys.includes(key);
                            const itemQty = item.quantity || 1;
                            return (
                                <article className="cart-item" key={key}>
                                    <div className="cart-item-image-container">
                                        <input
                                            type="checkbox"
                                            className="cart-item-checkbox"
                                            checked={isSelected}
                                            onChange={() => {
                                                if (selectedKeys.includes(key)) {
                                                    setSelectedKeys(selectedKeys.filter((k) => k !== key));
                                                } else {
                                                    setSelectedKeys([...selectedKeys, key]);
                                                }
                                            }}
                                            aria-label={`Select ${item.name}`}
                                        />
                                        <Link to={`/products/${item._id}`} className="cart-item-image">
                                            <img src={item.imageUrl || '/placeholder.jpg'} alt={item.name} />
                                        </Link>
                                    </div>

                                    <div className="cart-item-details">
                                        <Link to={`/products/${item._id}`} className="cart-item-name">{item.name}</Link>

                                        <div className="cart-item-price-row">
                                            <span className="cart-item-price">{formatPrice(item.price)}</span>
                                            {item.size && (
                                                <span className="cart-item-size">Size: UK {item.size}</span>
                                            )}
                                        </div>

                                        <div className="cart-item-controls">
                                            <div className="cart-quantity">
                                                <button
                                                    type="button"
                                                    disabled={itemQty <= 1}
                                                    onClick={() => changeQuantity(item, -1)}
                                                    aria-label={`Decrease quantity of ${item.name}`}
                                                >
                                                    <Minus size={15} />
                                                </button>
                                                <span>{itemQty}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => changeQuantity(item, 1)}
                                                    aria-label={`Increase quantity of ${item.name}`}
                                                >
                                                    <Plus size={15} />
                                                </button>
                                            </div>

                                            <button
                                                type="button"
                                                className="cart-remove-btn"
                                                onClick={() => dispatch(removeFromCart(keyOf(item)))}
                                            >
                                                <Trash2 size={16} /> Remove
                                            </button>
                                        </div>
                                    </div>

                                    <p className="cart-item-total">{formatPrice(item.price * itemQty)}</p>
                                </article>
                            );
                        })}
                    </section>

                    <aside className="cart-summary">
                        <h2>Order summary</h2>

                        <div className="cart-summary-row">
                            <span>Subtotal</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>

                        <div className="cart-summary-row">
                            <span>Shipping</span>
                            <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
                        </div>

                        {shipping > 0 && (
                            <p className="cart-summary-hint">
                                Add {formatPrice(FREE_SHIPPING_ABOVE - subtotal)} more for free shipping.
                            </p>
                        )}

                        <div className="cart-summary-row cart-summary-total">
                            <span>Total</span>
                            <span>{formatPrice(total)}</span>
                        </div>

                        {hasSelectedItemsWithoutSize ? (
                            <p className="cart-summary-hint" style={{ color: '#f04438', marginBottom: 12 }}>
                                Select valid size for: {selectedItemsWithoutSize.map((item) => item.name).join(', ')} before checkout
                            </p>
                        ) : null}
                        <button
                            type="button"
                            className="cart-primary-btn"
                            onClick={() => {
                                if (hasSelectedItemsWithoutSize) {
                                    alert(`Please select a valid size for: ${selectedItemsWithoutSize.map((item) => item.name).join(', ')}`);
                                    return;
                                }
                                if (selectedKeys.length === 0) {
                                    alert('Please select at least one item to checkout.');
                                    return;
                                }
                                sessionStorage.setItem('cartSelectedKeys', JSON.stringify(selectedKeys));
                                navigate('/checkout');
                            }}
                            disabled={hasSelectedItemsWithoutSize || selectedKeys.length === 0}
                            style={hasSelectedItemsWithoutSize || selectedKeys.length === 0 ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
                        >
                            Proceed to checkout
                        </button>

                        <Link to="/products" className="cart-continue-link">Continue shopping</Link>
                    </aside>
                </div>
            </div>

            {/* Clear cart confirmation modal */}
            <ConfirmModal
                isOpen={showClearModal}
                title="Clear Cart"
                message="Are you sure you want to remove all items from your cart?"
                confirmText="Clear"
                cancelText="Cancel"
                iconBg="#fff0f0"
                iconColor="#f04438"
                confirmVariant="danger"
                onConfirm={() => {
                    setShowClearModal(false);
                    dispatch(clearCart());
                    setSelectedKeys([]);
                }}
                onCancel={() => setShowClearModal(false)}
            />
        </main>
    );
};

export default Cart;
