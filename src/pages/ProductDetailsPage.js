 import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { deleteProduct, getProductDetails, addToCart, addToCompare, updateProductStock } from '../actions/productActions'
import Message from '../components/Message'
import { Spinner, Row, Col, Container, Card, Button, Modal, Badge, Form, Alert, Tab, Tabs, ListGroup, Image } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { CREATE_PRODUCT_RESET, DELETE_PRODUCT_RESET, UPDATE_PRODUCT_RESET, CARD_CREATE_RESET, UPDATE_PRODUCT_STOCK_RESET } from '../constants'
import { 
    FaUser, 
    FaEnvelope, 
    FaStar, 
    FaHeart, 
    FaShoppingCart, 
    FaShare, 
    FaTruck, 
    FaShieldAlt, 
    FaUndo, 
    FaLeaf, 
    FaWeight, 
    FaTag,
    FaCheckCircle,
    FaTimesCircle,
    FaPlus,
    FaMinus,
    FaEye,
    FaBalanceScale,
    FaMapMarkerAlt,
    FaBox,
    FaCalendarAlt,
    FaClock,
    FaWarehouse
} from 'react-icons/fa'

function ProductDetailsPage({ history, match }) {
    const dispatch = useDispatch()

    const [show, setShow] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [activeTab, setActiveTab] = useState('description');
    const [showStockModal, setShowStockModal] = useState(false);
    const [newStock, setNewStock] = useState('');

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const productDetailsReducer = useSelector(state => state.productDetailsReducer)
    const { loading, error, product } = productDetailsReducer

    const userLoginReducer = useSelector(state => state.userLoginReducer)
    const { userInfo } = userLoginReducer

    const deleteProductReducer = useSelector(state => state.deleteProductReducer)
    const { success: productDeletionSuccess } = deleteProductReducer

    const cartReducer = useSelector(state => state.cartReducer)
    const { items: cartItems } = cartReducer || {}

    const updateProductStockReducer = useSelector(state => state.updateProductStockReducer)
    const { loading: updatingStock, success: stockUpdateSuccess, error: stockUpdateError } = updateProductStockReducer

    useEffect(() => {
        const id = match && match.params ? match.params.id : undefined
        if (id && id !== 'undefined') {
            dispatch(getProductDetails(id))
        }
        dispatch({ type: UPDATE_PRODUCT_RESET })
        dispatch({ type: CREATE_PRODUCT_RESET })
        dispatch({ type: CARD_CREATE_RESET })
    }, [dispatch, match])

    useEffect(() => {
        if (stockUpdateSuccess) {
            setShowStockModal(false)
            setNewStock('')
            dispatch({ type: UPDATE_PRODUCT_STOCK_RESET })
            dispatch(getProductDetails(match.params.id)) // Refresh product details
        }
    }, [stockUpdateSuccess, dispatch, match])

    const confirmDelete = () => {
        handleClose()
        dispatch(deleteProduct(match.params.id))
        history.push("/")
    }

    const handleAddToCart = () => {
        if (product && product.stock) {
            dispatch(addToCart(product, quantity))
            alert(`${product.name} added to cart!`)
        }
    }

    const handleAddToCompare = () => {
        if (product) {
            dispatch(addToCompare(product))
            alert(`${product.name} added to compare!`)
        }
    }

    const handleQuantityChange = (change) => {
        const newQuantity = quantity + change
        if (newQuantity >= 1 && newQuantity <= (product?.available_quantity || 999)) {
            setQuantity(newQuantity)
        }
    }

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: product.name,
                text: product.description,
                url: window.location.href,
            })
        } else {
            setShowShareModal(true)
        }
    }

    const copyToClipboard = () => {
        navigator.clipboard.writeText(window.location.href)
        alert('Link copied to clipboard!')
        setShowShareModal(false)
    }

    const isInCart = cartItems.some(item => item.id === product?.id)
    const isOwner = !!(userInfo && product && userInfo.id === product.seller_id)

    const handleStockUpdate = () => {
        setNewStock(product?.available_quantity || 0)
        setShowStockModal(true)
    }

    const handleStockSubmit = (e) => {
        e.preventDefault()
        if (product && newStock !== '') {
            dispatch(updateProductStock(product.id, parseInt(newStock)))
        }
    }

    if (productDeletionSuccess) {
        alert("Product successfully deleted.")
        dispatch({ type: DELETE_PRODUCT_RESET })
    }

    return (
        <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' }}>
            {/* Delete Confirmation Modal */}
            <Modal show={show} onHide={handleClose} centered>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <i style={{ color: "#e6e600" }} className="fas fa-exclamation-triangle"></i>
                        {" "}Delete Confirmation
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>Are you sure you want to delete this product <em>"{product.name}"</em>?</Modal.Body>
                <Modal.Footer>
                    <Button variant="danger" onClick={() => confirmDelete()}>Confirm Delete</Button>
                    <Button variant="outline-success" onClick={handleClose}>Cancel</Button>
                </Modal.Footer>
            </Modal>

            {/* Share Modal */}
            <Modal show={showShareModal} onHide={() => setShowShareModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Share Product</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p>Share this product with others:</p>
                    <Form.Control type="text" value={window.location.href} readOnly />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="primary" onClick={copyToClipboard}>Copy Link</Button>
                    <Button variant="secondary" onClick={() => setShowShareModal(false)}>Close</Button>
                </Modal.Footer>
            </Modal>

            {loading && (
                <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '50vh' }}>
                    <Spinner animation="border" variant="success" className="mr-3" />
                    <h5 className="mb-0 text-success">Loading Product Details...</h5>
                </div>
            )}

            {error ? (
                <Container className="py-5">
                    <Message variant='danger'>{error}</Message>
                </Container>
            ) : product && (
                <Container className="py-4">
                    {/* Breadcrumb */}
                    <nav aria-label="breadcrumb" className="mb-4">
                        <ol className="breadcrumb">
                            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
                            <li className="breadcrumb-item"><Link to="/products/">Products</Link></li>
                            <li className="breadcrumb-item active">{product.category || 'Agricultural'}</li>
                        </ol>
                    </nav>

                    <Row>
                        {/* Product Images */}
                        <Col lg={6} className="mb-4">
                            <Card className="shadow-sm border-0">
                                <div className="position-relative">
                                    <Image 
                                        src={product.image} 
                                        fluid 
                                        className="w-100" 
                                        style={{ height: '500px', objectFit: 'cover' }}
                                    />
                                    {product.stock ? (
                                        <Badge bg="success" className="position-absolute top-0 start-0 m-3">
                                            <FaCheckCircle className="me-1" /> In Stock
                                        </Badge>
                                    ) : (
                                        <Badge bg="danger" className="position-absolute top-0 start-0 m-3">
                                            <FaTimesCircle className="me-1" /> Out of Stock
                                        </Badge>
                                    )}
                                    
                                    {/* Action Buttons */}
                                    <div className="position-absolute top-0 end-0 m-3 d-flex flex-column gap-2">
                                        <Button 
                                            variant="light" 
                                            size="sm" 
                                            className="rounded-circle shadow"
                                            onClick={() => setIsWishlisted(!isWishlisted)}
                                        >
                                            <FaHeart className={isWishlisted ? 'text-danger' : 'text-muted'} />
                                        </Button>
                                        <Button 
                                            variant="light" 
                                            size="sm" 
                                            className="rounded-circle shadow"
                                            onClick={handleShare}
                                        >
                                            <FaShare />
                                        </Button>
                                        <Button 
                                            variant="light" 
                                            size="sm" 
                                            className="rounded-circle shadow"
                                            onClick={handleAddToCompare}
                                        >
                                            <FaBalanceScale />
                                        </Button>
                                    </div>
                                </div>
                                
                                {(userInfo && userInfo.admin) || (userInfo && userInfo.id === product.seller_id) ? (
                                    <Card.Footer className="d-flex gap-2">
                                        {(userInfo && userInfo.admin) || isOwner ? (
                                            <Button variant="danger" className="flex-fill" onClick={handleShow}>
                                                <i className="fas fa-trash me-1"></i>Delete
                                            </Button>
                                        ) : null}
                                        <Button variant="success" className="flex-fill" onClick={handleStockUpdate}>
                                            <FaWarehouse className="me-1" />Update Stock
                                        </Button>
                                    </Card.Footer>
                                ) : null}
                            </Card>
                        </Col>

                        {/* Product Information */}
                        <Col lg={6} className="mb-4">
                            <Card className="shadow-sm border-0 h-100">
                                <Card.Body className="p-4">
                                    {/* Product Title & Rating */}
                                    <div className="mb-3">
                                        <h1 className="h3 text-dark mb-2">{product.name}</h1>
                                        <div className="d-flex align-items-center mb-2">
                                            <div className="d-flex text-warning me-2">
                                                {[...Array(5)].map((_, i) => (
                                                    <FaStar key={i} size={16} />
                                                ))}
                                            </div>
                                            <span className="text-muted">({product.rating || '4.5'})</span>
                                        </div>
                                        {product.brand && (
                                            <Badge bg="secondary" className="mb-2">
                                                <FaTag className="me-1" /> {product.brand}
                                            </Badge>
                                        )}
                                    </div>

                                    {/* Price */}
                                    <div className="mb-4">
                                        <h2 className="text-success mb-1">₹{product.price}</h2>
                                        {product.available_quantity && (
                                            <small className="text-muted">
                                                <FaWeight className="me-1" /> Available: {product.available_quantity} {product.weight_unit || 'units'}
                                            </small>
                                        )}
                                    </div>

                                    {/* Key Features */}
                                    <div className="mb-4">
                                        <h6 className="text-dark mb-3">Product Information:</h6>
                                        <ListGroup variant="flush">
                                            {product.category && (
                                                <ListGroup.Item className="px-0 py-1">
                                                    <FaLeaf className="text-success me-2" />
                                                    <strong>Category:</strong> {product.category}
                                                </ListGroup.Item>
                                            )}
                                            {product.crop_type && (
                                                <ListGroup.Item className="px-0 py-1">
                                                    <FaLeaf className="text-success me-2" />
                                                    <strong>Crop Type:</strong> {product.crop_type}
                                                </ListGroup.Item>
                                            )}
                                            {product.quality && (
                                                <ListGroup.Item className="px-0 py-1">
                                                    <FaStar className="text-warning me-2" />
                                                    <strong>Quality:</strong> {product.quality}
                                                </ListGroup.Item>
                                            )}
                                            {product.origin && (
                                                <ListGroup.Item className="px-0 py-1">
                                                    <FaMapMarkerAlt className="text-info me-2" />
                                                    <strong>Origin:</strong> {product.origin}
                                                </ListGroup.Item>
                                            )}
                                            {product.brand && (
                                                <ListGroup.Item className="px-0 py-1">
                                                    <FaTag className="text-primary me-2" />
                                                    <strong>Brand:</strong> {product.brand}
                                                </ListGroup.Item>
                                            )}
                                            {product.min_order_qty && (
                                                <ListGroup.Item className="px-0 py-1">
                                                    <FaBox className="text-secondary me-2" />
                                                    <strong>Min Order:</strong> {product.min_order_qty} {product.weight_unit || 'units'}
                                                </ListGroup.Item>
                                            )}
                                        </ListGroup>
                                    </div>

                                    {/* Product Attributes */}
                                    {product.attributes && Object.keys(product.attributes).length > 0 && (
                                        <div className="mb-4">
                                            <h6 className="text-dark mb-3">Product Features:</h6>
                                            <div className="d-flex flex-wrap gap-2">
                                                {product.attributes.organic && (
                                                    <Badge bg="success" className="p-2">
                                                        <FaLeaf className="me-1" /> Organic Certified
                                                    </Badge>
                                                )}
                                                {product.attributes.pesticide_free && (
                                                    <Badge bg="info" className="p-2">
                                                        <FaShieldAlt className="me-1" /> Pesticide Free
                                                    </Badge>
                                                )}
                                                {product.attributes.fresh && (
                                                    <Badge bg="warning" className="p-2">
                                                        <FaStar className="me-1" /> Fresh Harvest
                                                    </Badge>
                                                )}
                                                {product.attributes.seasonal && (
                                                    <Badge bg="secondary" className="p-2">
                                                        <FaCalendarAlt className="me-1" /> Seasonal
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Additional Product Details */}
                                    {product.attributes && (
                                        <div className="mb-4">
                                            <h6 className="text-dark mb-3">Additional Details:</h6>
                                            <ListGroup variant="flush">
                                                {product.attributes.farming_method && (
                                                    <ListGroup.Item className="px-0 py-1">
                                                        <FaLeaf className="text-success me-2" />
                                                        <strong>Farming Method:</strong> {product.attributes.farming_method}
                                                    </ListGroup.Item>
                                                )}
                                                {product.attributes.packaging_type && (
                                                    <ListGroup.Item className="px-0 py-1">
                                                        <FaBox className="text-info me-2" />
                                                        <strong>Packaging:</strong> {product.attributes.packaging_type}
                                                    </ListGroup.Item>
                                                )}
                                                {product.attributes.shelf_life && (
                                                    <ListGroup.Item className="px-0 py-1">
                                                        <FaClock className="text-warning me-2" />
                                                        <strong>Shelf Life:</strong> {product.attributes.shelf_life}
                                                    </ListGroup.Item>
                                                )}
                                                {product.attributes.harvest_date && (
                                                    <ListGroup.Item className="px-0 py-1">
                                                        <FaCalendarAlt className="text-success me-2" />
                                                        <strong>Harvest Date:</strong> {new Date(product.attributes.harvest_date).toLocaleDateString()}
                                                    </ListGroup.Item>
                                                )}
                                            </ListGroup>
                                        </div>
                                    )}

                                    {/* Storage Instructions */}
                                    {product.attributes && product.attributes.storage_instructions && (
                                        <div className="mb-4">
                                            <h6 className="text-dark mb-3">Storage Instructions:</h6>
                                            <Alert variant="info" className="mb-0">
                                                <FaTruck className="me-2" />
                                                {product.attributes.storage_instructions}
                                            </Alert>
                                        </div>
                                    )}

                                    {/* Nutritional Information */}
                                    {product.attributes && product.attributes.nutritional_info && (
                                        <div className="mb-4">
                                            <h6 className="text-dark mb-3">Nutritional Information:</h6>
                                            <Alert variant="success" className="mb-0">
                                                <FaStar className="me-2" />
                                                {product.attributes.nutritional_info}
                                            </Alert>
                                        </div>
                                    )}

                                    {/* Quantity & Actions */}
                                    {!isOwner && (
                                        <>
                                            {/* Quantity Selector */}
                                            <div className="mb-4">
                                                <h6 className="text-dark mb-2">Quantity:</h6>
                                                <div className="d-flex align-items-center">
                                                    <Button 
                                                        variant="outline-secondary" 
                                                        size="sm" 
                                                        onClick={() => handleQuantityChange(-1)}
                                                        disabled={quantity <= 1}
                                                    >
                                                        <FaMinus />
                                                    </Button>
                                                    <Form.Control 
                                                        type="number" 
                                                        value={quantity} 
                                                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                                        className="mx-2 text-center" 
                                                        style={{ width: '80px' }}
                                                        min="1"
                                                        max={product.available_quantity || 999}
                                                    />
                                                    <Button 
                                                        variant="outline-secondary" 
                                                        size="sm" 
                                                        onClick={() => handleQuantityChange(1)}
                                                        disabled={quantity >= (product.available_quantity || 999)}
                                                    >
                                                        <FaPlus />
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="mb-4">
                                                <Row className="g-2">
                                                    <Col md={6}>
                                                        {product.stock ? (
                                                            <Button 
                                                                variant="success" 
                                                                size="lg" 
                                                                className="w-100 mb-2"
                                                                onClick={handleAddToCart}
                                                                disabled={isInCart}
                                                            >
                                                                <FaShoppingCart className="me-2" />
                                                                {isInCart ? 'In Cart' : 'Add to Cart'}
                                                            </Button>
                                                        ) : (
                                                            <Button variant="secondary" size="lg" className="w-100 mb-2" disabled>
                                                                <FaTimesCircle className="me-2" />
                                                                Out of Stock
                                                            </Button>
                                                        )}
                                                    </Col>
                                                    <Col md={6}>
                                                        {product.stock && (
                                                            <Link to={`${product.id}/checkout/`} className="w-100">
                                                                <Button variant="warning" size="lg" className="w-100">
                                                                    <FaEye className="me-2" />
                                                                    Buy Now
                                                                </Button>
                                                            </Link>
                                                        )}
                                                    </Col>
                                                </Row>
                                            </div>
                                        </>
                                    )}

                                    {/* Owner Management Shortcut */}
                                    {isOwner && (
                                        <div className="mb-4">
                                            <Alert variant="secondary" className="d-flex justify-content-between align-items-center">
                                                <span>You are viewing your own product.</span>
                                                <Link to={`/product-update/${product.id}/`}>
                                                    <Button variant="success" size="sm">
                                                        Manage Product
                                                    </Button>
                                                </Link>
                                            </Alert>
                                        </div>
                                    )}

                                    {/* Delivery & Return Info */}
                                    <div className="border-top pt-3">
                                        <Row className="text-center">
                                            <Col md={4}>
                                                <div className="d-flex flex-column align-items-center">
                                                    <FaTruck className="text-success mb-2" size={24} />
                                                    <small className="text-muted">Free Delivery</small>
                                                </div>
                                            </Col>
                                            <Col md={4}>
                                                <div className="d-flex flex-column align-items-center">
                                                    <FaShieldAlt className="text-success mb-2" size={24} />
                                                    <small className="text-muted">Secure Payment</small>
                                                </div>
                                            </Col>
                                            <Col md={4}>
                                                <div className="d-flex flex-column align-items-center">
                                                    <FaUndo className="text-success mb-2" size={24} />
                                                    <small className="text-muted">Easy Returns</small>
                                                </div>
                                            </Col>
                                        </Row>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    {/* Product Details Tabs */}
                    <Row className="mt-4">
                        <Col>
                            <Card className="shadow-sm border-0">
                                <Card.Body>
                                    <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-3">
                                        <Tab eventKey="description" title="Description">
                                            <div className="p-3">
                                                <h5 className="mb-3">Product Description</h5>
                                                <p style={{ whiteSpace: 'pre-line', lineHeight: '1.6' }}>
                                                    {product.description || 'No description available.'}
                                                </p>
                                                
                                                {/* Product Specifications */}
                                                <div className="mt-4">
                                                    <h6 className="text-success mb-3">Product Specifications</h6>
                                                    <Row>
                                                        <Col md={6}>
                                                            <ListGroup variant="flush">
                                                                {product.category && (
                                                                    <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                        <strong>Category:</strong> {product.category}
                                                                    </ListGroup.Item>
                                                                )}
                                                                {product.crop_type && (
                                                                    <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                        <strong>Crop Type:</strong> {product.crop_type}
                                                                    </ListGroup.Item>
                                                                )}
                                                                {product.quality && (
                                                                    <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                        <strong>Quality Grade:</strong> {product.quality}
                                                                    </ListGroup.Item>
                                                                )}
                                                                {product.brand && (
                                                                    <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                        <strong>Brand:</strong> {product.brand}
                                                                    </ListGroup.Item>
                                                                )}
                                                            </ListGroup>
                                                        </Col>
                                                        <Col md={6}>
                                                            <ListGroup variant="flush">
                                                                {product.origin && (
                                                                    <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                        <strong>Origin:</strong> {product.origin}
                                                                    </ListGroup.Item>
                                                                )}
                                                                {product.weight_unit && (
                                                                    <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                        <strong>Weight Unit:</strong> {product.weight_unit}
                                                                    </ListGroup.Item>
                                                                )}
                                                                {product.min_order_qty && (
                                                                    <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                        <strong>Min Order Qty:</strong> {product.min_order_qty}
                                                                    </ListGroup.Item>
                                                                )}
                                                                {product.available_quantity && (
                                                                    <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                        <strong>Available Quantity:</strong> {product.available_quantity}
                                                                    </ListGroup.Item>
                                                                )}
                                                            </ListGroup>
                                                        </Col>
                                                    </Row>
                                                </div>

                                                {/* Product Features */}
                                                {product.attributes && (
                                                    <div className="mt-4">
                                                        <h6 className="text-success mb-3">Product Features</h6>
                                                        <div className="d-flex flex-wrap gap-2 mb-3">
                                                            {product.attributes.organic && (
                                                                <Badge bg="success" className="p-2">
                                                                    <FaLeaf className="me-1" /> Organic Certified
                                                                </Badge>
                                                            )}
                                                            {product.attributes.pesticide_free && (
                                                                <Badge bg="info" className="p-2">
                                                                    <FaShieldAlt className="me-1" /> Pesticide Free
                                                                </Badge>
                                                            )}
                                                            {product.attributes.fresh && (
                                                                <Badge bg="warning" className="p-2">
                                                                    <FaStar className="me-1" /> Fresh Harvest
                                                                </Badge>
                                                            )}
                                                            {product.attributes.seasonal && (
                                                                <Badge bg="secondary" className="p-2">
                                                                    <FaCalendarAlt className="me-1" /> Seasonal
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Additional Details */}
                                                {product.attributes && (
                                                    <div className="mt-4">
                                                        <h6 className="text-success mb-3">Additional Information</h6>
                                                        <Row>
                                                            <Col md={6}>
                                                                <ListGroup variant="flush">
                                                                    {product.attributes.farming_method && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Farming Method:</strong> {product.attributes.farming_method}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                    {product.attributes.packaging_type && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Packaging Type:</strong> {product.attributes.packaging_type}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                    {product.attributes.shelf_life && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Shelf Life:</strong> {product.attributes.shelf_life}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                </ListGroup>
                                                            </Col>
                                                            <Col md={6}>
                                                                <ListGroup variant="flush">
                                                                    {product.attributes.harvest_date && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Harvest Date:</strong> {new Date(product.attributes.harvest_date).toLocaleDateString()}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                    {product.attributes.storage_instructions && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Storage:</strong> {product.attributes.storage_instructions}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                    {product.attributes.nutritional_info && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Nutrition:</strong> {product.attributes.nutritional_info}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                </ListGroup>
                                                            </Col>
                                                        </Row>
                                                    </div>
                                                )}
                                            </div>
                                        </Tab>
                                        
                                        <Tab eventKey="farmer" title="Farmer Information">
                                            <div className="p-3">
                                                {product.seller_name ? (
                                                    <div>
                                                        <h5 className="mb-3">
                                                            <FaUser className="me-2" />
                                                            Product from Farmer
                                                        </h5>
                                                        <Card className="border-success">
                                                            <Card.Body>
                                                                <div className="d-flex align-items-center mb-3">
                                                                    <Badge bg="success" className="me-3 p-2">
                                                                        <FaUser className="me-1" /> Farmer
                                                                    </Badge>
                                                                    <div>
                                                                        <h6 className="mb-1">{product.seller_name}</h6>
                                                                        {product.seller_email && (
                                                                            <small className="text-muted">
                                                                                <FaEnvelope className="me-1" />
                                                                                {product.seller_email}
                                                                            </small>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <Alert variant="success" className="mb-0">
                                                                    <FaLeaf className="me-2" />
                                                                    This product is sourced directly from verified farmers, ensuring fresh and authentic agricultural produce.
                                                                </Alert>
                                                            </Card.Body>
                                                        </Card>
                                                    </div>
                                                ) : (
                                                    <p className="text-muted">Farmer information not available.</p>
                                                )}
                                            </div>
                                        </Tab>
                                        
                                        <Tab eventKey="specifications" title="Specifications">
                                            <div className="p-3">
                                                <h5 className="mb-3">Product Specifications</h5>
                                                
                                                {/* Basic Specifications */}
                                                <div className="mb-4">
                                                    <h6 className="text-success mb-3">Basic Information</h6>
                                                    <Row>
                                                        <Col md={6}>
                                                            <ListGroup variant="flush">
                                                                <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                    <strong>Product Name:</strong> {product.name}
                                                                </ListGroup.Item>
                                                                <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                    <strong>Category:</strong> {product.category || 'Not specified'}
                                                                </ListGroup.Item>
                                                                <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                    <strong>Crop Type:</strong> {product.crop_type || 'Not specified'}
                                                                </ListGroup.Item>
                                                                <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                    <strong>Quality Grade:</strong> {product.quality || 'Not specified'}
                                                                </ListGroup.Item>
                                                            </ListGroup>
                                                        </Col>
                                                        <Col md={6}>
                                                            <ListGroup variant="flush">
                                                                <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                    <strong>Price:</strong> ₹{product.price}
                                                                </ListGroup.Item>
                                                                <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                    <strong>Available Quantity:</strong> {product.available_quantity || 'Not specified'} {product.weight_unit || 'units'}
                                                                </ListGroup.Item>
                                                                <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                    <strong>Weight Unit:</strong> {product.weight_unit || 'Not specified'}
                                                                </ListGroup.Item>
                                                                <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                    <strong>Min Order Quantity:</strong> {product.min_order_qty || '1'}
                                                                </ListGroup.Item>
                                                            </ListGroup>
                                                        </Col>
                                                    </Row>
                                                </div>

                                                {/* Brand & Origin */}
                                                {(product.brand || product.origin) && (
                                                    <div className="mb-4">
                                                        <h6 className="text-success mb-3">Brand & Origin</h6>
                                                        <Row>
                                                            <Col md={6}>
                                                                {product.brand && (
                                                                    <ListGroup variant="flush">
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Brand:</strong> {product.brand}
                                                                        </ListGroup.Item>
                                                                    </ListGroup>
                                                                )}
                                                            </Col>
                                                            <Col md={6}>
                                                                {product.origin && (
                                                                    <ListGroup variant="flush">
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Origin:</strong> {product.origin}
                                                                        </ListGroup.Item>
                                                                    </ListGroup>
                                                                )}
                                                            </Col>
                                                        </Row>
                                                    </div>
                                                )}

                                                {/* Product Features */}
                                                {product.attributes && (
                                                    <div className="mb-4">
                                                        <h6 className="text-success mb-3">Product Features</h6>
                                                        <div className="d-flex flex-wrap gap-2 mb-3">
                                                            {product.attributes.organic && (
                                                                <Badge bg="success" className="p-2">
                                                                    <FaLeaf className="me-1" /> Organic Certified
                                                                </Badge>
                                                            )}
                                                            {product.attributes.pesticide_free && (
                                                                <Badge bg="info" className="p-2">
                                                                    <FaShieldAlt className="me-1" /> Pesticide Free
                                                                </Badge>
                                                            )}
                                                            {product.attributes.fresh && (
                                                                <Badge bg="warning" className="p-2">
                                                                    <FaStar className="me-1" /> Fresh Harvest
                                                                </Badge>
                                                            )}
                                                            {product.attributes.seasonal && (
                                                                <Badge bg="secondary" className="p-2">
                                                                    <FaCalendarAlt className="me-1" /> Seasonal
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Additional Specifications */}
                                                {product.attributes && (
                                                    <div className="mb-4">
                                                        <h6 className="text-success mb-3">Additional Specifications</h6>
                                                        <Row>
                                                            <Col md={6}>
                                                                <ListGroup variant="flush">
                                                                    {product.attributes.farming_method && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Farming Method:</strong> {product.attributes.farming_method}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                    {product.attributes.packaging_type && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Packaging Type:</strong> {product.attributes.packaging_type}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                    {product.attributes.shelf_life && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Shelf Life:</strong> {product.attributes.shelf_life}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                </ListGroup>
                                                            </Col>
                                                            <Col md={6}>
                                                                <ListGroup variant="flush">
                                                                    {product.attributes.harvest_date && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Harvest Date:</strong> {new Date(product.attributes.harvest_date).toLocaleDateString()}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                    {product.attributes.storage_instructions && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Storage Instructions:</strong> {product.attributes.storage_instructions}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                    {product.attributes.nutritional_info && (
                                                                        <ListGroup.Item className="px-0 py-2 border-bottom">
                                                                            <strong>Nutritional Info:</strong> {product.attributes.nutritional_info}
                                                                        </ListGroup.Item>
                                                                    )}
                                                                </ListGroup>
                                                            </Col>
                                                        </Row>
                                                    </div>
                                                )}
                                            </div>
                                        </Tab>
                                        
                                        <Tab eventKey="shipping" title="Shipping & Returns">
                                            <div className="p-3">
                                                <h5 className="mb-3">Shipping Information</h5>
                                                <Row>
                                                    <Col md={6}>
                                                        <h6>Delivery Options:</h6>
                                                        <ul>
                                                            <li>Standard Delivery: 3-5 business days</li>
                                                            <li>Express Delivery: 1-2 business days</li>
                                                            <li>Free delivery on orders above ₹500</li>
                                                        </ul>
                                                    </Col>
                                                    <Col md={6}>
                                                        <h6>Return Policy:</h6>
                                                        <ul>
                                                            <li>30-day return policy</li>
                                                            <li>Fresh produce: 7-day return</li>
                                                            <li>Free return shipping</li>
                                                            <li>Full refund or exchange</li>
                                                        </ul>
                                                    </Col>
                                                </Row>
                                            </div>
                                        </Tab>
                                    </Tabs>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Container>
            )}

            {/* Stock Update Modal */}
            <Modal show={showStockModal} onHide={() => setShowStockModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <FaWarehouse className="mr-2" />
                        Update Product Stock
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {product && (
                        <div>
                            <h6>Product: {product.name}</h6>
                            <p className="text-muted">Current Stock: {product.available_quantity || 0} {product.weight_unit || 'units'}</p>
                            
                            {stockUpdateError && (
                                <Alert variant="danger" className="mt-2">
                                    {stockUpdateError}
                                </Alert>
                            )}
                            
                            <Form onSubmit={handleStockSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>New Stock Quantity</Form.Label>
                                    <Form.Control
                                        type="number"
                                        min="0"
                                        value={newStock}
                                        onChange={(e) => setNewStock(e.target.value)}
                                        placeholder="Enter new stock quantity"
                                        required
                                    />
                                    <Form.Text className="text-muted">
                                        Enter the new available quantity for this product
                                    </Form.Text>
                                </Form.Group>
                                
                                <div className="d-flex justify-content-end gap-2">
                                    <Button 
                                        variant="secondary" 
                                        onClick={() => setShowStockModal(false)}
                                        disabled={updatingStock}
                                    >
                                        Cancel
                                    </Button>
                                    <Button 
                                        variant="success" 
                                        type="submit"
                                        disabled={updatingStock}
                                    >
                                        {updatingStock ? 'Updating...' : 'Update Stock'}
                                    </Button>
                                </div>
                            </Form>
                        </div>
                    )}
                </Modal.Body>
            </Modal>
        </div>
    )
}

export default ProductDetailsPage
