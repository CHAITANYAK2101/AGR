import React, { useEffect, useMemo, useState } from 'react'
import { useHistory } from 'react-router-dom'
import { Row, Col, Container, Card, Badge, Alert, Button, Form } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import CreateCardComponent from '../components/CreateCardComponent'
import ChargeCardComponent from '../components/ChargeCardComponent'
import Message from '../components/Message'
import { savedCardsList } from '../actions/cardActions'
import UserAddressComponent from '../components/UserAddressComponent'
import { checkTokenValidation } from '../actions/userActions'
import { CHARGE_CARD_RESET } from '../constants/index'
import { clearCart } from '../actions/productActions'
import axios from 'axios'
import { FaCreditCard, FaLeaf, FaMapMarkerAlt, FaShoppingBasket, FaLock, FaMoneyBillWave, FaBolt } from 'react-icons/fa'
import '../styles/checkout.css'

const CartCheckoutPage = () => {
    let history = useHistory()
    const dispatch = useDispatch()

    const [addressSelected, setAddressSelected] = useState(false)
    const [selectedAddressId, setSelectedAddressId] = useState(0)
    const [paymentMethod, setPaymentMethod] = useState('RAZORPAY') // RAZORPAY | COD | DEMO_CARD
    const [paying, setPaying] = useState(false)
    const [payError, setPayError] = useState('')

    const handleAddressId = (id) => {
        if (id) setAddressSelected(true)
        setSelectedAddressId(id)
    }

    const checkTokenValidationReducer = useSelector(state => state.checkTokenValidationReducer)
    const { error: tokenError } = checkTokenValidationReducer

    const createCardReducer = useSelector(state => state.createCardReducer)
    const { error: cardCreationError, success, loading: cardCreationLoading } = createCardReducer

    const userLoginReducer = useSelector(state => state.userLoginReducer)
    const { userInfo } = userLoginReducer

    const savedCardsListReducer = useSelector(state => state.savedCardsListReducer)
    const { stripeCards } = savedCardsListReducer

    // Get cart items
    const { items = [] } = useSelector(state => state.cartReducer || {})
    
    // Calculate total
    const total = items.reduce((acc, it) => acc + (Number(it.price) * (it.qty || 1)), 0)

    const authConfig = useMemo(() => ({
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userInfo?.token}`
        }
    }), [userInfo])

    const cartProductsPayload = useMemo(() => (
        items.map(it => ({
            product_id: it.id,
            quantity: it.qty || 1
        }))
    ), [items])

    useEffect(() => {
        if (!userInfo) {
            history.push("/login")
        } else if (items.length === 0) {
            history.push("/cart")
        } else {
            dispatch(checkTokenValidation())
            dispatch(savedCardsList())
            dispatch({ type: CHARGE_CARD_RESET })
        }
    }, [dispatch, history, success, userInfo, items.length])

    if (tokenError) {
        return <Message variant="danger">{tokenError}</Message>
    }

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) return resolve(true)
            const script = document.createElement('script')
            script.src = 'https://checkout.razorpay.com/v1/checkout.js'
            script.onload = () => resolve(true)
            script.onerror = () => resolve(false)
            document.body.appendChild(script)
        })
    }

    const payWithRazorpay = async () => {
        setPayError('')
        if (!addressSelected || !selectedAddressId) {
            setPayError('Please select a delivery address first.')
            return
        }
        if (!items.length) return

        setPaying(true)
        try {
            const ok = await loadRazorpayScript()
            if (!ok) throw new Error('Failed to load Razorpay checkout.')

            const { data } = await axios.post(
                '/payments/razorpay/create-order/',
                { address_id: selectedAddressId, products: cartProductsPayload },
                authConfig
            )

            const options = {
                key: data.key_id,
                amount: data.amount,
                currency: data.currency,
                name: 'AgroCart',
                description: 'Order payment',
                order_id: data.razorpay_order_id,
                prefill: data.prefill || {},
                handler: async (response) => {
                    try {
                        await axios.post(
                            '/payments/razorpay/verify/',
                            {
                                local_order_id: data.local_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_signature: response.razorpay_signature
                            },
                            authConfig
                        )
                        dispatch(clearCart())
                        history.push({
                            pathname: '/payment-status',
                            state: { detail: { name: 'Cart Items', price: total } }
                        })
                    } catch (e) {
                        setPayError(e?.response?.data?.detail || e.message || 'Payment verification failed.')
                    }
                },
                theme: { color: '#198754' }
            }

            const rz = new window.Razorpay(options)
            rz.on('payment.failed', (resp) => {
                setPayError(resp?.error?.description || 'Payment failed.')
            })
            rz.open()
        } catch (e) {
            setPayError(e?.response?.data?.detail || e.message || 'Failed to start Razorpay payment.')
        } finally {
            setPaying(false)
        }
    }

    const placeCOD = async () => {
        setPayError('')
        if (!addressSelected || !selectedAddressId) {
            setPayError('Please select a delivery address first.')
            return
        }
        setPaying(true)
        try {
            await axios.post(
                '/payments/cod/place-order/',
                { address_id: selectedAddressId, products: cartProductsPayload },
                authConfig
            )
            dispatch(clearCart())
            alert('Order placed with Cash on Delivery.')
            history.push('/all-orders/')
        } catch (e) {
            setPayError(e?.response?.data?.detail || e.message || 'Failed to place COD order.')
        } finally {
            setPaying(false)
        }
    }

    return (
        <Container className="checkout-page py-3 py-md-4">
            <Card className="checkout-hero mb-3 mb-md-4">
                <Card.Body className="p-3 p-md-4">
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                        <div>
                            <div className="d-flex align-items-center gap-2 mb-1">
                                <span className="checkout-chip"><FaShoppingBasket /> Checkout</span>
                                <Badge bg="success">{items.length} item(s)</Badge>
                            </div>
                            <div className="h4 mb-1 text-success fw-bold">Confirm your order</div>
                            <div className="text-muted small d-flex align-items-center gap-2">
                                <FaLeaf className="text-success" />
                                Fresh produce • Transparent pricing • Secure payment
                            </div>
                        </div>
                        <div className="d-flex align-items-center gap-2 text-muted small">
                            <FaLock className="text-success" /> Payments are secure
                        </div>
                    </div>
                </Card.Body>
            </Card>

            <Row className="g-3">
                <Col lg={6}>
                    <Card className="checkout-card mb-3">
                        <Card.Header className="bg-white border-0">
                            <div className="d-flex align-items-center justify-content-between">
                                <div className="fw-bold d-flex align-items-center gap-2 text-success">
                                    <FaShoppingBasket /> Order summary
                                </div>
                                <span className="checkout-chip">Total: ₹ {total.toFixed(2)}</span>
                            </div>
                        </Card.Header>
                        <Card.Body className="p-3 p-md-4">
                            {items.map((item, index) => (
                                <div key={item.id || index} className="checkout-line">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="checkout-thumb">
                                            {item.image ? <img src={item.image} alt={item.name} /> : null}
                                        </div>
                                        <div style={{ minWidth: 0 }} className="flex-grow-1">
                                            <div className="fw-bold text-truncate">{item.name}</div>
                                            <div className="text-muted small">
                                                Qty: {item.qty || 1} × ₹ {Number(item.price).toFixed(2)}
                                            </div>
                                        </div>
                                        <div className="text-end">
                                            <div className="fw-bold">₹ {(Number(item.price) * (item.qty || 1)).toFixed(2)}</div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <Alert variant="success" className="mt-3 mb-0">
                                <div className="d-flex justify-content-between">
                                    <span className="fw-bold">Payable now</span>
                                    <span className="fw-bold">₹ {total.toFixed(2)}</span>
                                </div>
                                <div className="small text-muted mt-1">Taxes/shipping (if any) are included in the shown prices.</div>
                            </Alert>
                        </Card.Body>
                    </Card>

                    <Card className="checkout-card">
                        <Card.Header className="bg-white border-0">
                            <div className="fw-bold d-flex align-items-center gap-2 text-success">
                                <FaMapMarkerAlt /> Delivery address
                            </div>
                        </Card.Header>
                        <Card.Body className="p-3 p-md-4">
                            <UserAddressComponent handleAddressId={handleAddressId} />
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={6}>
                    <Card className="checkout-card">
                        <Card.Header className="bg-white border-0">
                            <div className="fw-bold d-flex align-items-center gap-2 text-success">
                                <FaCreditCard /> Payment
                            </div>
                        </Card.Header>
                        <Card.Body className="p-3 p-md-4">
                            {payError && <Alert variant="danger">{payError}</Alert>}

                            <div className="mb-3">
                                <div className="fw-bold mb-2">Choose payment method</div>
                                <div className="d-flex flex-column gap-2">
                                    <Card className={`checkout-saved ${paymentMethod === 'RAZORPAY' ? 'border-success' : ''}`}>
                                        <Card.Body className="p-3">
                                            <Form.Check
                                                type="radio"
                                                name="payMethod"
                                                id="pay-razorpay"
                                                checked={paymentMethod === 'RAZORPAY'}
                                                onChange={() => setPaymentMethod('RAZORPAY')}
                                                label={
                                                    <span className="fw-bold d-inline-flex align-items-center gap-2">
                                                        <FaBolt className="text-success" /> Razorpay (UPI / Cards)
                                                    </span>
                                                }
                                            />
                                            <div className="text-muted small mt-1">Recommended for real payments (UPI, cards, netbanking).</div>
                                            <Button
                                                className="mt-2"
                                                variant="success"
                                                disabled={paying || paymentMethod !== 'RAZORPAY'}
                                                onClick={payWithRazorpay}
                                            >
                                                Pay ₹{total.toFixed(2)} with Razorpay
                                            </Button>
                                        </Card.Body>
                                    </Card>

                                    <Card className={`checkout-saved ${paymentMethod === 'COD' ? 'border-success' : ''}`}>
                                        <Card.Body className="p-3">
                                            <Form.Check
                                                type="radio"
                                                name="payMethod"
                                                id="pay-cod"
                                                checked={paymentMethod === 'COD'}
                                                onChange={() => setPaymentMethod('COD')}
                                                label={
                                                    <span className="fw-bold d-inline-flex align-items-center gap-2">
                                                        <FaMoneyBillWave className="text-success" /> Cash on Delivery
                                                    </span>
                                                }
                                            />
                                            <div className="text-muted small mt-1">Place order now, pay at delivery.</div>
                                            <Button
                                                className="mt-2"
                                                variant="outline-success"
                                                disabled={paying || paymentMethod !== 'COD'}
                                                onClick={placeCOD}
                                            >
                                                Place COD order
                                            </Button>
                                        </Card.Body>
                                    </Card>

                                    <Card className={`checkout-saved ${paymentMethod === 'DEMO_CARD' ? 'border-success' : ''}`}>
                                        <Card.Body className="p-3">
                                            <Form.Check
                                                type="radio"
                                                name="payMethod"
                                                id="pay-demo"
                                                checked={paymentMethod === 'DEMO_CARD'}
                                                onChange={() => setPaymentMethod('DEMO_CARD')}
                                                label={<span className="fw-bold">Demo card (existing)</span>}
                                            />
                                            <div className="text-muted small mt-1">This is your existing simulated card flow (kept for compatibility).</div>
                                        </Card.Body>
                                    </Card>
                                </div>
                            </div>

                            {paymentMethod === 'DEMO_CARD' && (
                                <>
                                    <CreateCardComponent addressSelected={addressSelected} stripeCards={stripeCards} />

                                    {cardCreationError && <Message variant='danger'>{cardCreationError}</Message>}

                                    {success && stripeCards && stripeCards.length > 0 ? (
                                        <Card className="mt-3 checkout-saved">
                                            <Card.Header className="bg-white">Saved card</Card.Header>
                                            <Card.Body>
                                                {stripeCards.map((card) => (
                                                    <div key={card.id} className="mb-3">
                                                        <div className="text-muted small mb-2">
                                                            Card: XXXX XXXX XXXX {card.card_number ? card.card_number.slice(12, 16) : 'XXXX'}
                                                        </div>
                                                        <ChargeCardComponent
                                                            addressSelected={addressSelected}
                                                            selectedAddressId={selectedAddressId}
                                                            product={{ name: 'Cart Items', price: total }}
                                                        />
                                                    </div>
                                                ))}
                                            </Card.Body>
                                        </Card>
                                    ) : (
                                        success ? <Message variant='info' className="mt-3">No saved cards available. Please add a card above.</Message> : null
                                    )}
                                </>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    )
}

export default CartCheckoutPage

