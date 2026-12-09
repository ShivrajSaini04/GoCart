import { useEffect, useState } from 'react';
import {
    ArrowLeft, BadgeCheck, Check, ChevronLeft, ChevronRight, Minus, Plus,
    RotateCcw, ShieldCheck, ShoppingBag, Star, Truck, Zap
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import apiService from '../services/api';
import '../style/showProduct.css';
import BackButton from '../components/BackButton';
import PageLoading from '../components/PageLoading';

const FALLBACK_SIZES = [6, 7, 8, 9, 10, 11];

const trustPoints = [
    { icon: Truck, label: 'Free delivery', note: 'On orders above ₹999' },
    { icon: RotateCcw, label: 'Easy returns', note: '7 days to return' },
    { icon: ShieldCheck, label: 'Authentic pairs', note: 'Verified brand partners' },
];

const cleanProductName = (name = '') => name
    .replace(/\s*(?:\(|\[)?\s*(?:sizes?\s*[:=]?\s*(?:(?:UK|US|EU)\s*)?|(?:UK|US|EU)\s*)\d+(?:\s*[,/&-]\s*\d+)*(?:\)|\])?\s*$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

const cleanDescription = (description = '') => description
    .replace(/(?:^|[.;]\s*)sizes?\s*:\s*(?:(?:UK|US|EU)\s*)?\d+(?:\s*,\s*\d+)*(?:\s*[.;])?/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;])/g, '$1')
    .replace(/^[\s.,;]+|[\s.,;]+$/g, '')
    .trim();

const getAvailableSizes = (description = '') => {
    const listedSizes = description.match(/\bsizes?\s*:\s*(?:(?:UK|US|EU)\s*)?([\d]+(?:\s*,\s*\d+)*)/i);
    if (!listedSizes) return FALLBACK_SIZES;

    return listedSizes[1].match(/\d+/g).map(Number);
};

const ShowProduct = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const cartItem = useSelector((state) => state.cart.cartItem);
    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [size, setSize] = useState(null);
    const [sizeError, setSizeError] = useState(false);
    const [cartFeedback, setCartFeedback] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    // Simulated gallery images - in real app these would come from product data
    const galleryImages = product?.galleryImages || [
        product?.imageUrl || '/placeholder.jpg'
    ];

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % galleryImages.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
    };

    const goToImage = (index) => {
        setCurrentImageIndex(index);
    };

    useEffect(() => {
        let isMounted = true;

        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError('');
                const data = await apiService.getProductById(id);
                if (isMounted) setProduct(data);
            } catch {
                if (isMounted) setError('We could not find this product. It may have been removed.');
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchProduct();
        return () => { isMounted = false; };
    }, [id]);

    const goBack = () => {
        if (window.history.length > 1) navigate(-1);
        else navigate('/products');
    };

    if (loading) {
        return (
            <main className="product-detail-page">
                <PageLoading message="Loading product details..." />
            </main>
        );
    }

    if (error || !product) {
        return (
            <main className="product-detail-page">
                <div className="product-detail-status product-detail-error">
                    <span className="product-detail-error-mark" aria-hidden="true">!</span>
                    <p className="product-detail-kicker">THE PAIR YOU’RE AFTER</p>
                    <h1>Product unavailable</h1>
                    <p>{error || 'This product could not be loaded.'}</p>
                    <BackButton onClick={goBack} label="Back to products" />
                </div>
            </main>
        );
    }

    const inStock = product.stock > 0;
    const lowStock = inStock && product.stock <= 5;
    const rating = Number(product.rating || 0);
    const productName = cleanProductName(product.name);
    const description = cleanDescription(product.description);
    const availableSizes = getAvailableSizes(product.description);
    const selectedCartItem = cartItem.find((item) => item._id === id && item.size === size);
    const inr = (value) => new Intl.NumberFormat('en-IN', {
        style: 'currency', currency: 'INR', maximumFractionDigits: 0
    }).format(value || 0);

    const changeQuantity = (amount) => {
        setQuantity((current) => Math.max(1, Math.min(product.stock, current + amount)));
    };

    const cartPayload = () => ({
        _id: product._id,
        name: productName,
        price: product.price,
        imageUrl: product.imageUrl,
        size,
        quantity
    });

    const handleAddToCart = () => {
        if (!size) {
            setSizeError(true);
            return;
        }

        if (selectedCartItem) {
            setCartFeedback(`UK ${size} is already in your cart.`);
            return;
        }

        dispatch(addToCart(cartPayload()));
        setCartFeedback(`${productName} · UK ${size} added to your cart.`);
    };

    const handleBuyNow = () => {
        if (!size) {
            setSizeError(true);
            return;
        }

        dispatch(addToCart(cartPayload()));
        sessionStorage.setItem('cartSelectedKeys', JSON.stringify([`${product._id}__${size}`]));
        navigate('/checkout');
    };

    return (
        <main className="product-detail-page">
            <div className="product-detail-container">
                <nav className="product-detail-breadcrumb" aria-label="Breadcrumb">
                    <button type="button" onClick={goBack} className="product-detail-back">
                        <ArrowLeft size={16} />
                        <span>All sneakers</span>
                    </button>
                    <span className="product-detail-breadcrumb-separator">/</span>
                    <Link to="/products">Shop all</Link>
                    <span className="product-detail-breadcrumb-separator">/</span>
                    <span className="product-detail-breadcrumb-current">{product.category}</span>
                </nav>

                <section className="product-detail-card" aria-labelledby="product-name">
                    <div className="product-detail-gallery">
                        <div className="product-detail-image-wrap">
                            <span className="product-detail-image-caption">
                                <span className="product-detail-caption-dot" />
                                GOCART / SNEAKER DEPT.
                            </span>
                            <span className="product-detail-image-mark" aria-hidden="true">GC<br />01</span>
                            {galleryImages.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        className="product-detail-image-nav product-detail-image-nav-prev"
                                        onClick={prevImage}
                                        aria-label="Previous image"
                                    >
                                        <ChevronLeft size={18} />
                                    </button>
                                    <button
                                        type="button"
                                        className="product-detail-image-nav product-detail-image-nav-next"
                                        onClick={nextImage}
                                        aria-label="Next image"
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </>
                            )}
                            <img
                                src={galleryImages[currentImageIndex] || '/placeholder.jpg'}
                                alt={productName}
                                className="product-detail-image"
                                loading={currentImageIndex === 0 ? "eager" : "lazy"}
                            />
                            <div className="product-detail-image-footer">
                                <span>
                                    {currentImageIndex + 1} <i /> {galleryImages.length}
                                </span>
                                {rating > 0 && (
                                    <span className="product-detail-image-rating">
                                        <Star size={14} fill="currentColor" />
                                        {rating.toFixed(1)}
                                    </span>
                                )}
                            </div>
                        </div>
                        {galleryImages.length > 1 && (
                            <div className="product-detail-thumbnails">
                                {galleryImages.map((img, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        className={`product-detail-thumb ${idx === currentImageIndex ? 'active' : ''}`}
                                        onClick={() => goToImage(idx)}
                                        aria-label={`View image ${idx + 1}`}
                                        aria-pressed={idx === currentImageIndex}
                                    >
                                        <img
                                            src={img}
                                            alt={`${productName} view ${idx + 1}`}
                                            className="product-detail-thumb-img"
                                        />
                                        <span className="sr-only">{idx === currentImageIndex ? 'Current view' : ''}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                        <p className="product-detail-image-note">
                            <BadgeCheck size={16} />
                            A fresh pair, ready for your rotation.
                        </p>
                    </div>

                    <div className="product-detail-content">
                        <div className="product-detail-topline">
                            <span className="product-detail-category">GO / {product.category.toUpperCase()} EDIT</span>
                            <span className={`product-detail-stock ${inStock ? (lowStock ? 'low' : 'available') : 'unavailable'}`}>
                                <span />
                                {inStock
                                    ? (lowStock ? `Only ${product.stock} left` : 'Available now')
                                    : 'Out of stock'}
                            </span>
                        </div>

                        <h1 id="product-name">{productName}</h1>

                        {(rating > 0 || product.numReviews > 0) && (
                            <div className="product-detail-rating" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
                                <span className="product-detail-stars" aria-hidden="true">
                                    <Star size={15} fill="currentColor" />
                                </span>
                                <strong>{rating.toFixed(1)}</strong>
                                <span className="product-detail-review-count">
                                    {product.numReviews || 0} verified reviews
                                </span>
                            </div>
                        )}

                        <div className="product-detail-price-row">
                            <p className="product-detail-price">{inr(product.price)}</p>
                            <span className="product-detail-tax">Inclusive of all taxes</span>
                        </div>

                        {description && (
                            <div className="product-detail-description-block">
                                <span className="product-detail-description-label">THE DETAILS</span>
                                <p className="product-detail-description">{description}</p>
                            </div>
                        )}

                        {inStock && (
                            <div className={`product-detail-sizes ${sizeError ? 'has-error' : ''}`}>
                                <div className="product-detail-sizes-head">
                                    <div>
                                        <span className="product-detail-sizes-label">Choose your size</span>
                                        <span className="product-detail-sizes-subtitle">UK sizing</span>
                                    </div>
                                    <span className="product-detail-size-hint">Size availability varies by pair</span>
                                </div>
                                <div
                                    className="size-options"
                                    role="radiogroup"
                                    aria-label="Select shoe size in UK sizing"
                                    aria-describedby={sizeError ? 'size-error' : undefined}
                                >
                                    {availableSizes.map((value) => (
                                        <button
                                            key={value}
                                            type="button"
                                            role="radio"
                                            aria-checked={size === value}
                                            className={`size-chip ${size === value ? 'active' : ''}`}
                                            onClick={() => {
                                                setSize(value);
                                                setSizeError(false);
                                                setCartFeedback('');
                                            }}
                                        >
                                            {value}
                                            {size === value && <Check size={13} aria-hidden="true" />}
                                        </button>
                                    ))}
                                </div>
                                {sizeError && (
                                    <p className="size-error" id="size-error" role="alert">
                                        Select a size to add this pair to your bag.
                                    </p>
                                )}
                            </div>
                        )}

                        {inStock ? (
                            <>
                                <div className="product-detail-actions">
                                    <div className="quantity-picker" aria-label="Quantity">
                                        <button
                                            type="button"
                                            onClick={() => changeQuantity(-1)}
                                            disabled={quantity === 1}
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus size={15} />
                                        </button>
                                        <span aria-live="polite">{quantity}</span>
                                        <button
                                            type="button"
                                            onClick={() => changeQuantity(1)}
                                            disabled={quantity === product.stock}
                                            aria-label="Increase quantity"
                                        >
                                            <Plus size={15} />
                                        </button>
                                    </div>
                                    <button type="button" className="product-detail-cart-button" onClick={handleAddToCart}>
                                        <ShoppingBag size={18} />
                                        Add to bag
                                    </button>
                                    <button type="button" className="product-detail-buy-button" onClick={handleBuyNow}>
                                        Buy it now
                                        <Zap size={16} fill="currentColor" />
                                    </button>
                                </div>
                                {cartFeedback ? (
                                    <p className="product-detail-cart-feedback" role="status">
                                        <Check size={15} />
                                        {cartFeedback}
                                    </p>
                                ) : (
                                    <p className="product-detail-subtotal">
                                        {quantity} {quantity === 1 ? 'pair' : 'pairs'} · <strong>{inr(product.price * quantity)}</strong>
                                    </p>
                                )}
                            </>
                        ) : (
                            <button type="button" className="product-detail-cart-button is-disabled" disabled>
                                Currently unavailable
                            </button>
                        )}

                        <ul className="product-detail-trust">
                            {trustPoints.map(({ icon: Icon, label, note }) => (
                                <li key={label}>
                                    <span className="product-detail-trust-icon"><Icon size={17} /></span>
                                    <span className="product-detail-trust-copy">
                                        <strong>{label}</strong>
                                        <span>{note}</span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <p className="product-detail-footnote">
                    <ShieldCheck size={15} />
                    Every order is packed with care by the GoCart team.
                </p>
            </div>
        </main>
    );
};

export default ShowProduct;
