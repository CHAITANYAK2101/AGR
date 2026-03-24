import React from 'react'
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { addToCompare, addToCart } from '../actions/productActions'
import '../styles/AmazonStyle.css'

/**
 * @param {'shop'|'admin'} variant - shop: cart/compare; admin: view/edit for operations
 */
function Product({ product, variant = 'shop' }) {
    const dispatch = useDispatch()

    const onCompare = () => {
        dispatch(addToCompare(product))
    }

    const onAddToCart = () => {
        dispatch(addToCart(product, 1))
    }

    if (variant === 'admin') {
        const qty = product.available_quantity
        const inStock = product.stock !== false && (qty == null || Number(qty) > 0)
        return (
            <div className="product-card product-card--admin">
                <Link to={`/product/${product.id}`} style={{ textDecoration: 'none' }}>
                    <div className="product-card-image-container">
                        <img
                            src={product.image}
                            alt={product.name}
                            className="product-card-image"
                        />
                    </div>
                </Link>

                <div className="product-card-body">
                    <div className="product-card-admin-badge">Listing</div>
                    <Link to={`/product/${product.id}`} style={{ textDecoration: 'none' }}>
                        <h3 className="product-card-title">{product.name}</h3>
                    </Link>

                    <div className="product-card-meta text-muted small mb-2">
                        <div>
                            <strong>ID:</strong> {product.id}
                            {product.seller_name != null && (
                                <>
                                    {' · '}
                                    <strong>Seller:</strong> {product.seller_name}
                                </>
                            )}
                        </div>
                        <div className="mt-1">
                            <strong>Stock:</strong>{' '}
                            {inStock ? (
                                <span className="text-success">{qty != null ? `${qty} units` : 'In stock'}</span>
                            ) : (
                                <span className="text-danger">Out of stock</span>
                            )}
                        </div>
                    </div>

                    {product.rating != null && (
                        <div className="product-rating">
                            <span className="product-stars">★★★★☆</span>
                            <span className="product-rating-count">{product.rating}</span>
                        </div>
                    )}

                    <div className="product-price">
                        <span className="product-price-symbol">₹</span>
                        {product.price}
                    </div>

                    <div className="product-admin-actions">
                        <Link
                            to={`/product/${product.id}`}
                            className="btn-admin-outline text-center text-decoration-none"
                        >
                            View details
                        </Link>
                        <Link
                            to={`/product-update/${product.id}/`}
                            className="btn-admin-primary text-center text-decoration-none"
                        >
                            Edit listing
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="product-card">
            <Link to={`/product/${product.id}`} style={{ textDecoration: 'none' }}>
                <div className="product-card-image-container">
                    <img 
                        src={product.image} 
                        alt={product.name}
                        className="product-card-image"
                    />
                </div>
            </Link>
            
            <div className="product-card-body">
                <Link to={`/product/${product.id}`} style={{ textDecoration: 'none' }}>
                    <h3 className="product-card-title">
                        {product.name}
                    </h3>
                </Link>

                {product.rating && (
                    <div className="product-rating">
                        <span className="product-stars">★★★★☆</span>
                        <span className="product-rating-count">
                            {product.rating}
                        </span>
                    </div>
                )}

                <div className="product-price">
                    <span className="product-price-symbol">₹</span>
                    {product.price}
                </div>

                <div className="product-buttons">
                    <button 
                        className="btn-amazon-secondary" 
                        onClick={onAddToCart}
                    >
                        Add to Cart
                    </button>
                    <button 
                        className="btn-amazon-outline" 
                        onClick={onCompare}
                    >
                        Add to Compare
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Product
