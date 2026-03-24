 import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Form, Button, Card, Row, Col, Container } from 'react-bootstrap'
import { createProduct } from '../actions/productActions'
import { useHistory } from 'react-router'
import { checkTokenValidation, logout } from '../actions/userActions'
import { CREATE_PRODUCT_RESET } from '../constants'
import Message from '../components/Message'
import { FaLeaf, FaTag, FaStar, FaBox } from 'react-icons/fa'

const ProductCreatePage = () => {
    let history = useHistory()
    const dispatch = useDispatch()

    // Basic Information
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [price, setPrice] = useState("")
    const [stock, setStock] = useState(false)
    const [availableQuantity, setAvailableQuantity] = useState("")
    const [image, setImage] = useState(null)
    
    // Product Details
    const [category, setCategory] = useState("")
    const [cropType, setCropType] = useState("")
    const [quality, setQuality] = useState("")
    const [rating, setRating] = useState("")
    const [brand, setBrand] = useState("")
    const [origin, setOrigin] = useState("")
    const [weightUnit, setWeightUnit] = useState("kg")
    const [minOrderQty, setMinOrderQty] = useState("1")
    
    // Additional Attributes
    const [attributes, setAttributes] = useState({
        organic: false,
        pesticide_free: false,
        fresh: false,
        seasonal: false,
        storage_instructions: "",
        shelf_life: "",
        nutritional_info: "",
        farming_method: "",
        harvest_date: "",
        packaging_type: ""
    })

    const userLoginReducer = useSelector(state => state.userLoginReducer)
    const { userInfo } = userLoginReducer

    const createProductReducer = useSelector(state => state.createProductReducer)
    const { product, success: productCreationSuccess, error: productCreationError } = createProductReducer

    const checkTokenValidationReducer = useSelector(state => state.checkTokenValidationReducer)
    const { error: tokenError } = checkTokenValidationReducer

    useEffect(() => {
        if (!userInfo) {
            history.push("/login")
            return
        }
        if (userInfo.role === 'ADMIN') {
            history.replace('/admin')
            return
        }
        dispatch(checkTokenValidation())
    }, [dispatch, userInfo, history])

    if (userInfo?.role === 'ADMIN') {
        return null
    }

    const handleAttributeChange = (key, value) => {
        setAttributes(prev => ({
            ...prev,
            [key]: value
        }))
    }

    const onSubmit = (e) => {
        e.preventDefault()
        let form_data = new FormData()
        
        // Basic Information
        form_data.append('name', name)
        form_data.append('description', description)
        form_data.append('price', price)
        form_data.append('stock', stock)
        form_data.append('available_quantity', availableQuantity || '0')
        form_data.append('image', image)
        
        // Product Details
        if (category) form_data.append('category', category)
        if (cropType) form_data.append('crop_type', cropType)
        if (quality) form_data.append('quality', quality)
        if (rating) form_data.append('rating', rating)
        if (brand) form_data.append('brand', brand)
        if (origin) form_data.append('origin', origin)
        if (weightUnit) form_data.append('weight_unit', weightUnit)
        if (minOrderQty) form_data.append('min_order_qty', minOrderQty)
        
        // Additional Attributes
        form_data.append('attributes', JSON.stringify(attributes))
        
        dispatch(createProduct(form_data))
    }

    if (productCreationSuccess) {
        alert("Product successfully created.")
        history.push(`/product/${product.id}/`)
        dispatch({ type: CREATE_PRODUCT_RESET })
    }

    if (userInfo && tokenError === "Request failed with status code 401") {
        alert("Session expired, please login again.")
        dispatch(logout())
        history.push("/login")
        window.location.reload()
    }

    return (
        <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', padding: '2rem' }}>
            {productCreationError && <Message variant='danger'>{productCreationError.image[0]}</Message>}

            <Container>
                <Row className="justify-content-center">
                    <Col lg={10}>
                        <Card className="shadow border-0" style={{ borderRadius: '1rem' }}>
                            <Card.Header className="bg-success text-white text-center py-3">
                                <h3 className="mb-0">
                                    <FaBox className="me-2" />
                                    Add New Product
                                </h3>
                                {userInfo && (
                                    <small className="d-block mt-2">
                                        <strong>Uploading as:</strong> {userInfo.username}
                                    </small>
                                )}
                            </Card.Header>
                            
                            <Card.Body className="p-4">
                <Form onSubmit={onSubmit}>
                                    {/* Basic Information Section */}
                                    <div className="mb-5">
                                        <h5 className="text-success mb-3 border-bottom pb-2">
                                            <FaTag className="me-2" />
                                            Basic Information
                                        </h5>
                                        
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Product Name *</strong></Form.Label>
                        <Form.Control
                            required
                            type="text"
                            value={name}
                                                        placeholder="e.g., Fresh Organic Tomatoes"
                            onChange={(e) => setName(e.target.value)}
                        />
                    </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Price (₹) *</strong></Form.Label>
                                                    <Form.Control
                                                        required
                                                        type="number"
                                                        step="0.01"
                                                        value={price}
                                                        placeholder="e.g., 199.99"
                                                        onChange={(e) => setPrice(e.target.value)}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Form.Group className="mb-3">
                                            <Form.Label><strong>Description *</strong></Form.Label>
                        <Form.Control
                            required
                                                as="textarea"
                                                rows={3}
                            value={description}
                                                placeholder="Describe your product in detail..."
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </Form.Group>

                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Available Quantity</strong></Form.Label>
                        <Form.Control
                                                        type="number"
                                                        value={availableQuantity}
                                                        placeholder="Enter quantity"
                                                        min="0"
                                                        onChange={(e) => setAvailableQuantity(e.target.value)}
                                                    />
                                                    <Form.Text className="text-muted">
                                                        Leave empty if quantity varies
                                                    </Form.Text>
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Weight Unit</strong></Form.Label>
                                                    <Form.Control
                                                        as="select"
                                                        value={weightUnit}
                                                        onChange={(e) => setWeightUnit(e.target.value)}
                                                    >
                                                        <option value="kg">Kilograms (kg)</option>
                                                        <option value="g">Grams (g)</option>
                                                        <option value="lbs">Pounds (lbs)</option>
                                                        <option value="pieces">Pieces</option>
                                                        <option value="bunches">Bunches</option>
                                                        <option value="bags">Bags</option>
                                                    </Form.Control>
                    </Form.Group>
                                            </Col>
                                        </Row>

                                        <Form.Group className="mb-3">
                        <Form.Check
                            type="checkbox"
                            label="In Stock"
                            checked={stock}
                            onChange={() => setStock(!stock)}
                        />
                    </Form.Group>
                                    </div>

                                    {/* Product Details Section */}
                                    <div className="mb-5">
                                        <h5 className="text-success mb-3 border-bottom pb-2">
                                            <FaLeaf className="me-2" />
                                            Product Details
                                        </h5>
                                        
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Category</strong></Form.Label>
                                                    <Form.Control
                                                        as="select"
                                                        value={category}
                                                        onChange={(e) => setCategory(e.target.value)}
                                                    >
                                                        <option value="">Select Category</option>
                                                        <option value="Vegetables">Vegetables</option>
                                                        <option value="Fruits">Fruits</option>
                                                        <option value="Grains">Grains</option>
                                                        <option value="Spices">Spices</option>
                                                        <option value="Herbs">Herbs</option>
                                                        <option value="Nuts">Nuts</option>
                                                        <option value="Dairy">Dairy</option>
                                                        <option value="Other">Other</option>
                                                    </Form.Control>
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Crop Type</strong></Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        value={cropType}
                                                        placeholder="e.g., Cherry Tomatoes, Basmati Rice"
                                                        onChange={(e) => setCropType(e.target.value)}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Quality Grade</strong></Form.Label>
                                                    <Form.Control
                                                        as="select"
                                                        value={quality}
                                                        onChange={(e) => setQuality(e.target.value)}
                                                    >
                                                        <option value="">Select Quality</option>
                                                        <option value="Premium">Premium</option>
                                                        <option value="Grade A">Grade A</option>
                                                        <option value="Grade B">Grade B</option>
                                                        <option value="Standard">Standard</option>
                                                        <option value="Organic">Organic</option>
                                                    </Form.Control>
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Rating (1-5)</strong></Form.Label>
                                                    <Form.Control
                                                        type="number"
                                                        min="1"
                                                        max="5"
                                                        step="0.1"
                                                        value={rating}
                                                        placeholder="e.g., 4.5"
                                                        onChange={(e) => setRating(e.target.value)}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Brand Name</strong></Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        value={brand}
                                                        placeholder="e.g., Farm Fresh, Organic Valley"
                                                        onChange={(e) => setBrand(e.target.value)}
                                                    />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Origin/Location</strong></Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        value={origin}
                                                        placeholder="e.g., Punjab, India"
                                                        onChange={(e) => setOrigin(e.target.value)}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Minimum Order Quantity</strong></Form.Label>
                                                    <Form.Control
                                                        type="number"
                                                        min="1"
                                                        value={minOrderQty}
                                                        placeholder="e.g., 1"
                                                        onChange={(e) => setMinOrderQty(e.target.value)}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                    </div>

                                    {/* Additional Attributes Section */}
                                    <div className="mb-5">
                                        <h5 className="text-success mb-3 border-bottom pb-2">
                                            <FaStar className="me-2" />
                                            Additional Attributes
                                        </h5>
                                        
                                        <Row>
                                            <Col md={6}>
                                                <h6 className="text-dark mb-3">Product Features</h6>
                                                <div className="d-flex flex-column gap-2">
                                                    <Form.Check
                                                        type="checkbox"
                                                        label="Organic Certified"
                                                        checked={attributes.organic}
                                                        onChange={(e) => handleAttributeChange('organic', e.target.checked)}
                                                    />
                                                    <Form.Check
                                                        type="checkbox"
                                                        label="Pesticide Free"
                                                        checked={attributes.pesticide_free}
                                                        onChange={(e) => handleAttributeChange('pesticide_free', e.target.checked)}
                                                    />
                                                    <Form.Check
                                                        type="checkbox"
                                                        label="Fresh Harvest"
                                                        checked={attributes.fresh}
                                                        onChange={(e) => handleAttributeChange('fresh', e.target.checked)}
                                                    />
                                                    <Form.Check
                                                        type="checkbox"
                                                        label="Seasonal Product"
                                                        checked={attributes.seasonal}
                                                        onChange={(e) => handleAttributeChange('seasonal', e.target.checked)}
                                                    />
                                                </div>
                                            </Col>
                                            <Col md={6}>
                                                <h6 className="text-dark mb-3">Product Information</h6>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Farming Method</strong></Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        value={attributes.farming_method}
                                                        placeholder="e.g., Traditional, Hydroponic, Greenhouse"
                                                        onChange={(e) => handleAttributeChange('farming_method', e.target.value)}
                                                    />
                                                </Form.Group>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Packaging Type</strong></Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        value={attributes.packaging_type}
                                                        placeholder="e.g., Plastic bag, Cardboard box, Mesh bag"
                                                        onChange={(e) => handleAttributeChange('packaging_type', e.target.value)}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Storage Instructions</strong></Form.Label>
                                                    <Form.Control
                                                        as="textarea"
                                                        rows={2}
                                                        value={attributes.storage_instructions}
                                                        placeholder="e.g., Store in cool, dry place"
                                                        onChange={(e) => handleAttributeChange('storage_instructions', e.target.value)}
                                                    />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Shelf Life</strong></Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        value={attributes.shelf_life}
                                                        placeholder="e.g., 7 days, 2 weeks"
                                                        onChange={(e) => handleAttributeChange('shelf_life', e.target.value)}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Harvest Date</strong></Form.Label>
                                                    <Form.Control
                                                        type="date"
                                                        value={attributes.harvest_date}
                                                        onChange={(e) => handleAttributeChange('harvest_date', e.target.value)}
                                                    />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label><strong>Nutritional Information</strong></Form.Label>
                                                    <Form.Control
                                                        as="textarea"
                                                        rows={2}
                                                        value={attributes.nutritional_info}
                                                        placeholder="e.g., High in Vitamin C, Rich in Fiber"
                                                        onChange={(e) => handleAttributeChange('nutritional_info', e.target.value)}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                    </div>

                                    {/* Image Upload Section */}
                                    <div className="mb-4">
                                        <h5 className="text-success mb-3 border-bottom pb-2">
                                            <FaBox className="me-2" />
                                            Product Image
                                        </h5>
                                        
                                        <Form.Group className="mb-3">
                                            <Form.Label><strong>Product Image *</strong></Form.Label>
                        <Form.Control
                            required
                            type="file"
                                                accept="image/*"
                            onChange={(e) => setImage(e.target.files[0])}
                        />
                                            <Form.Text className="text-muted">
                                                Upload a clear, high-quality image of your product
                                            </Form.Text>
                    </Form.Group>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="d-flex justify-content-between mt-4 pt-3 border-top">
                                        <Button 
                                            type="submit" 
                                            variant="success" 
                                            size="lg"
                                            className="px-5"
                                        >
                                            <FaBox className="me-2" />
                                            Create Product
                                        </Button>
                                        <Button 
                                            variant="outline-secondary" 
                                            size="lg"
                                            onClick={() => history.push("/")}
                                            className="px-4"
                                        >
                                            Cancel
                                        </Button>
                    </div>
                </Form>
                            </Card.Body>
            </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    )
}

export default ProductCreatePage