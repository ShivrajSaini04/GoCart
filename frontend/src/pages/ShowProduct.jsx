import { useEffect, useState } from 'react';
import {
    Check, ChevronLeft, ChevronRight, LockKeyhole, Minus, Plus,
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
const KNOWN_BRANDS = ['Air Jordan', 'New Balance', 'Under Armour', 'Nike', 'adidas', 'Puma', 'Vans'];

const trustPoints = [
    { icon: Truck, label: 'Free delivery' },
    { icon: ShieldCheck, label: 'In stock' },
    { icon: RotateCcw, label: 'Easy returns' },
    { icon: LockKeyhole, label: 'Secure payment' },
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
    const availableSizes = FALLBACK_SIZES;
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

    const productBrand = KNOWN_BRANDS.find((brand) => productName.toLowerCase().startsWith(brand.toLowerCase()))
        || productName.split(/\s+/)[0]
        || 'SNEAKERS';

    return (
        <main className="product-detail-page">
            <div className="product-detail-container">
                <nav className="product-detail-breadcrumb" aria-label="Breadcrumb">
                    <Link to="/">Home</Link>
                    <span>/</span>
                    <Link to="/products">Sneakers</Link>
                    <span>/</span>
                    <Link to={`/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
                    <span>/</span>
                    <span className="product-detail-breadcrumb-current">{productName}</span>
                </nav>

                <section className="product-detail-layout" aria-labelledby="product-name">
                    <div className="product-detail-gallery">
                        <div className="product-detail-image-wrap">
                            {galleryImages.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        className="product-detail-image-nav product-detail-image-nav-prev"
                                        onClick={prevImage}
                                        aria-label="Previous product image"
                                    >
                                        <ChevronLeft size={20} />
                                    </button>
                                    <button
                                        type="button"
                                        className="product-detail-image-nav product-detail-image-nav-next"
                                        onClick={nextImage}
                                        aria-label="Next product image"
                                    >
                                        <ChevronRight size={20} />
                                    </button>
                                </>
                            )}
                            <img
                                src={galleryImages[currentImageIndex] || '/placeholder.jpg'}
                                alt={productName}
                                className="product-detail-image"
                                loading={currentImageIndex === 0 ? 'eager' : 'lazy'}
                            />
                            {rating > 0 && (
                                <span className="product-detail-image-rating">
                                    <Star size={14} fill="currentColor" />
                                    {rating.toFixed(1)}
                                </span>
                            )}
                        </div>

                        <div className="product-detail-gallery-rail" aria-label="Product images">
                            {galleryImages.map((image, index) => (
                                <button
                                    key={`${image}-${index}`}
                                    type="button"
                                    className={`product-detail-thumb ${index === currentImageIndex ? 'active' : ''}`}
                                    onClick={() => goToImage(index)}
                                    aria-label={`Show product image ${index + 1}`}
                                    aria-pressed={index === currentImageIndex}
                                >
                                    <img src={image} alt="" className="product-detail-thumb-img" />
                                </button>
                            ))}
                            <span className="product-detail-gallery-count">
                                {String(currentImageIndex + 1).padStart(2, '0')} / {String(galleryImages.length).padStart(2, '0')}
                            </span>
                        </div>
                    </div>

                    <div className="product-detail-content">
                        <div className="product-detail-heading">
                            <span className="product-detail-brand">{productBrand}</span>
                            <span className={`product-detail-stock ${inStock ? (lowStock ? 'low' : 'available') : 'unavailable'}`}>
                                <span />
                                {inStock ? (lowStock ? `Only ${product.stock} left` : 'In stock') : 'Out of stock'}
                            </span>
                        </div>

                        <h1 id="product-name">{productName}</h1>

                        {(rating > 0 || product.numReviews > 0) && (
                            <div className="product-detail-rating" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
                                <span className="product-detail-stars" aria-hidden="true">
                                    {Array.from({ length: 5 }, (_, index) => (
                                        <Star key={index} size={15} fill="currentColor" />
                                    ))}
                                </span>
                                <strong>{rating.toFixed(1)}</strong>
                                <span className="product-detail-review-count">({product.numReviews || 0} reviews)</span>
                            </div>
                        )}

                        <div className="product-detail-price-row">
                            <p className="product-detail-price">{inr(product.price)}</p>
                            <span className="product-detail-tax">Inclusive of all taxes</span>
                        </div>

                        {description && <p className="product-detail-description">{description}</p>}

                        {inStock && (
                            <div className={`product-detail-sizes ${sizeError ? 'has-error' : ''}`}>
                                <div className="product-detail-sizes-head">
                                    <span className="product-detail-sizes-label">Select size</span>
                                    <span className="product-detail-sizes-subtitle">UK</span>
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
                                        Please select a size to continue.
                                    </p>
                                )}
                            </div>
                        )}

                        <ul className="product-detail-perks" aria-label="Shopping benefits">
                            {trustPoints.map(({ icon: Icon, label }) => (
                                <li key={label}>
                                    <Icon size={14} />
                                    <span>{label === 'In stock' && !inStock ? 'Out of stock' : label}</span>
                                </li>
                            ))}
                        </ul>

                        {inStock ? (
                            <>
                                <div className="product-detail-actions">
                                    <button type="button" className="product-detail-cart-button" onClick={handleAddToCart}>
                                        <ShoppingBag size={17} />
                                        Add to Bag
                                    </button>
                                    <button type="button" className="product-detail-buy-button" onClick={handleBuyNow}>
                                        Buy It Now
                                        <Zap size={16} fill="currentColor" />
                                    </button>
                                </div>
                                <div className="product-detail-order-row">
                                    <div className="quantity-picker" aria-label="Quantity">
                                        <button
                                            type="button"
                                            onClick={() => changeQuantity(-1)}
                                            disabled={quantity === 1}
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus size={14} />
                                        </button>
                                        <span aria-live="polite">{quantity}</span>
                                        <button
                                            type="button"
                                            onClick={() => changeQuantity(1)}
                                            disabled={quantity === product.stock}
                                            aria-label="Increase quantity"
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                    {cartFeedback ? (
                                        <p className="product-detail-cart-feedback" role="status">
                                            <Check size={14} />
                                            {cartFeedback}
                                        </p>
                                    ) : (
                                        <p className="product-detail-subtotal">
                                            {quantity} {quantity === 1 ? 'pair' : 'pairs'}
                                            <strong>{inr(product.price * quantity)}</strong>
                                        </p>
                                    )}
                                </div>
                            </>
                        ) : (
                            <button type="button" className="product-detail-cart-button is-disabled" disabled>
                                Currently unavailable
                            </button>
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
};

export default ShowProduct;
