 import React, { useState, useEffect } from 'react'
import { Form, Button, Spinner, Container, Row, Col, Card, Alert } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { getProductDetails, updateProduct, deleteProduct } from '../actions/productActions'
import { checkTokenValidation, logout } from '../actions/userActions'
import { UPDATE_PRODUCT_RESET, DELETE_PRODUCT_RESET } from '../constants'
import Message from '../components/Message'

const ProductUpdatePage = ({ match }) => {
    const dispatch = useDispatch()
    const history = useHistory()

    const productDetailsReducer = useSelector(state => state.productDetailsReducer)
    const { loading: loadingPageDetails, product } = productDetailsReducer

    const updateProductReducer = useSelector(state => state.updateProductReducer)
    const { success, loading: loadingUpdate, error } = updateProductReducer

    const deleteProductReducer = useSelector(state => state.deleteProductReducer)
    const { success: deleteSuccess, error: deleteError, loading: deleting } = deleteProductReducer || {}

    const userLoginReducer = useSelector(state => state.userLoginReducer)
    const { userInfo } = userLoginReducer

    const checkTokenValidationReducer = useSelector(state => state.checkTokenValidationReducer)
    const { error: tokenError } = checkTokenValidationReducer

    // Basic Information
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [price, setPrice] = useState("")
    const [stock, setStock] = useState(false)
    const [availableQuantity, setAvailableQuantity] = useState("")
    const [image, setImage] = useState("")
    const [newImage, setNewImage] = useState(false)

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

    useEffect(() => {
        if (!userInfo) {
            history.push("/login")
        } else {
            dispatch(checkTokenValidation())
            dispatch(getProductDetails(match.params.id))
        }
    }, [dispatch, userInfo, history, match])

    // Prefill form when product loads
    useEffect(() => {
        if (product) {
            setName(product.name || "")
            setDescription(product.description || "")
            setPrice(product.price || "")
            setStock(!!product.stock)
            setAvailableQuantity(
                product.available_quantity !== undefined && product.available_quantity !== null
                    ? product.available_quantity
                    : ""
            )
            setCategory(product.category || "")
            setCropType(product.crop_type || "")
            setQuality(product.quality || "")
            setRating(product.rating || "")
            setBrand(product.brand || "")
            setOrigin(product.origin || "")
            setWeightUnit(product.weight_unit || "kg")
            setMinOrderQty(
                product.min_order_qty !== undefined && product.min_order_qty !== null
                    ? product.min_order_qty
                    : "1"
            )

            const attrs = product.attributes || {}
            setAttributes({
                organic: !!attrs.organic,
                pesticide_free: !!attrs.pesticide_free,
                fresh: !!attrs.fresh,
                seasonal: !!attrs.seasonal,
                storage_instructions: attrs.storage_instructions || "",
                shelf_life: attrs.shelf_life || "",
                nutritional_info: attrs.nutritional_info || "",
                farming_method: attrs.farming_method || "",
                harvest_date: attrs.harvest_date || "",
                packaging_type: attrs.packaging_type || ""
            })
        }
    }, [product])

    const handleAttributeChange = (key, value) => {
        setAttributes(prev => ({
            ...prev,
            [key]: value
        }))
    }

    const submitHandler = (e) => {
        e.preventDefault()
        if (!product) return

        const productId = product.id
        const formData = new FormData()

        // Basic Information
        formData.append('name', name)
        formData.append('description', description)
        formData.append('price', price)
        formData.append('stock', stock)
        formData.append('available_quantity', availableQuantity || '0')

        // Product Details
        if (category) formData.append('category', category)
        if (cropType) formData.append('crop_type', cropType)
        if (quality) formData.append('quality', quality)
        if (rating) formData.append('rating', rating)
        if (brand) formData.append('brand', brand)
        if (origin) formData.append('origin', origin)
        if (weightUnit) formData.append('weight_unit', weightUnit)
        if (minOrderQty) formData.append('min_order_qty', minOrderQty)

        // Additional Attributes
        formData.append('attributes', JSON.stringify(attributes))

        // Image (optional)
        if (newImage && image) formData.append('image', image)

        dispatch(updateProduct(productId, formData))
    }

    const handleDelete = () => {
        if (!product) return
        if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
            dispatch(deleteProduct(product.id))
            history.push("/farmer")
        }
    }

    if (success) {
        alert("Product successfully updated.")
        dispatch({ type: UPDATE_PRODUCT_RESET })
        history.push("/farmer")
    }

    if (deleteSuccess) {
        alert("Product successfully deleted.")
        dispatch({ type: DELETE_PRODUCT_RESET })
    }

    if (userInfo && tokenError === "Request failed with status code 401") {
        alert("Session expired, please login again.")
        dispatch(logout())
        history.push("/login")
        window.location.reload()
    }

    return (
        <Container className="py-4">
            <Row className="justify-content-center">
                <Col md={10}>
                    <Card className="shadow border-0">
                        <Card.Header className="bg-success text-white d-flex justify-content-between align-items-center">
                            <h3 className="mb-0">Manage Product</h3>
                            <small>Update or delete your product</small>
                        </Card.Header>
                        <Card.Body>
                            {(error || deleteError) && (
                                <Alert variant="danger">
                                    {error && (error.image ? error.image[0] : error)}
                                    {deleteError && !error && deleteError}
                                </Alert>
                            )}
                    {loadingPageDetails && <Spinner animation="border" className="d-block mx-auto" />}
                            {loadingUpdate && <Spinner animation="border" className="d-block mx-auto mt-2" />}
                            {deleting && <Spinner animation="border" className="d-block mx-auto mt-2" />}

                    {!loadingPageDetails && product && (
                                <Form onSubmit={submitHandler} className="p-2">
                                    {/* Image Section */}
                                    <Form.Group controlId='image' className="mb-4">
                                <Form.Label><b>Product Image</b></Form.Label>
                                <div className="mb-3">
                                    <img src={product.image} alt={product.name} height="200" />
                                </div>
                                {newImage ? (
                                    <>
                                        <Form.Control type="file" onChange={(e) => setImage(e.target.files[0])} />
                                        <Button
                                            variant="secondary"
                                            className="mt-2"
                                            onClick={() => {
                                                setNewImage(false)
                                                setImage("")
                                                dispatch({ type: UPDATE_PRODUCT_RESET })
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                    </>
                                ) : (
                                    <Button
                                        variant="success"
                                        onClick={() => setNewImage(true)}
                                    >
                                        Choose different image
                                    </Button>
                                )}
                            </Form.Group>

                                    {/* Basic Information */}
                                    <h5 className="text-success mb-3 border-bottom pb-2">Basic Information</h5>
                                    <Row>
                                        <Col md={6}>
                                            <Form.Group controlId='name' className="mb-3">
                                <Form.Label><b>Product Name</b></Form.Label>
                                <Form.Control
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Product name"
                                                    required
                                />
                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group controlId='price' className="mb-3">
                                                <Form.Label><b>Price (₹)</b></Form.Label>
                                <Form.Control
                                    type="number"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    placeholder="199.99"
                                    step="0.01"
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Form.Group controlId='description' className="mb-3">
                                        <Form.Label><b>Product Description</b></Form.Label>
                                        <Form.Control
                                            as="textarea"
                                            rows={3}
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            placeholder="Product description"
                                            required
                                />
                            </Form.Group>

                                    <Row>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label><b>Available Quantity</b></Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    value={availableQuantity}
                                                    placeholder="Enter quantity"
                                                    min="0"
                                                    onChange={(e) => setAvailableQuantity(e.target.value)}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label><b>Weight Unit</b></Form.Label>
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

                                    <Form.Group controlId='stock' className="mb-4">
                                <Form.Check
                                    type="checkbox"
                                    label="In Stock"
                                    checked={stock}
                                    onChange={() => setStock(!stock)}
                                />
                            </Form.Group>

                                    {/* Product Details */}
                                    <h5 className="text-success mb-3 border-bottom pb-2">Product Details</h5>
                                    <Row>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label><b>Category</b></Form.Label>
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
                                                <Form.Label><b>Crop Type</b></Form.Label>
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
                                                <Form.Label><b>Quality Grade</b></Form.Label>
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
                                                <Form.Label><b>Rating (1-5)</b></Form.Label>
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
                                                <Form.Label><b>Brand Name</b></Form.Label>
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
                                                <Form.Label><b>Origin/Location</b></Form.Label>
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
                                            <Form.Group className="mb-4">
                                                <Form.Label><b>Minimum Order Quantity</b></Form.Label>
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

                                    {/* Additional Attributes */}
                                    <h5 className="text-success mb-3 border-bottom pb-2">Additional Attributes</h5>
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
                                                <Form.Label><b>Farming Method</b></Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    value={attributes.farming_method}
                                                    placeholder="e.g., Traditional, Hydroponic, Greenhouse"
                                                    onChange={(e) => handleAttributeChange('farming_method', e.target.value)}
                                                />
                                            </Form.Group>
                                            <Form.Group className="mb-3">
                                                <Form.Label><b>Packaging Type</b></Form.Label>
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
                                                <Form.Label><b>Storage Instructions</b></Form.Label>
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
                                                <Form.Label><b>Shelf Life</b></Form.Label>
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
                                                <Form.Label><b>Harvest Date</b></Form.Label>
                                                <Form.Control
                                                    type="date"
                                                    value={attributes.harvest_date}
                                                    onChange={(e) => handleAttributeChange('harvest_date', e.target.value)}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group className="mb-4">
                                                <Form.Label><b>Nutritional Information</b></Form.Label>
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

                                    {/* Actions */}
                                    <div className="d-flex justify-content-between mt-4 pt-3 border-top">
                                        <div>
                                            <Button
                                                type="submit"
                                                variant='success'
                                                className="me-2"
                                                disabled={loadingUpdate || deleting}
                                            >
                                                Save Changes
                                            </Button>
                                <Button 
                                    variant='secondary' 
                                    onClick={() => {
                                                    history.push("/farmer")
                                    }}
                                >
                                    Cancel
                                            </Button>
                                        </div>
                                        <Button
                                            variant='danger'
                                            onClick={handleDelete}
                                            disabled={deleting}
                                        >
                                            Delete Product
                                </Button>
                            </div>
                        </Form>
                    )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    )
}

export default ProductUpdatePage