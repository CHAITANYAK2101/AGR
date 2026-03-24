import React, { useMemo } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Row, Col, Card, Button, Badge, Alert, ListGroup } from 'react-bootstrap'
import { removeFromCart, clearCart, setCartQty } from '../actions/productActions'
import { useHistory } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { FaShoppingCart, FaTrash, FaMinus, FaPlus, FaLeaf, FaArrowRight } from 'react-icons/fa'
import '../styles/cart.css'

export default function CartPage() {
  const dispatch = useDispatch()
  const history = useHistory()
  const { items = [] } = useSelector(state => state.cartReducer || {})

  const totals = useMemo(() => {
    const subtotal = items.reduce((acc, it) => acc + (Number(it.price) * (it.qty || 1)), 0)
    const shipping = subtotal >= 500 || subtotal === 0 ? 0 : 49
    const grandTotal = subtotal + shipping
    return { subtotal, shipping, grandTotal }
  }, [items])

  const goToCheckout = () => {
    if (items.length > 0) {
      // Navigate to cart checkout with all items
      history.push('/cart/checkout')
    }
  }

  return (
    <div className="cart-page">
      <Card className="cart-hero mb-3 mb-md-4">
        <Card.Body className="p-3 p-md-4">
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <div className="d-inline-flex align-items-center gap-2 text-success fw-bold">
                  <FaShoppingCart /> Your Cart
                </div>
                <Badge bg={items.length ? 'success' : 'secondary'}>{items.length} item(s)</Badge>
              </div>
              <div className="cart-muted small d-flex align-items-center gap-2">
                <FaLeaf className="text-success" />
                Fresh picks from verified farmers — reviewed before checkout.
              </div>
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <Link to="/">
                <Button variant="outline-success">Continue shopping</Button>
              </Link>
              <Button
                variant="outline-danger"
                onClick={() => dispatch(clearCart())}
                disabled={!items.length}
                className="d-inline-flex align-items-center gap-2"
              >
                <FaTrash /> Clear
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>

      {!items.length ? (
        <Card className="cart-card">
          <Card.Body className="p-4 text-center">
            <div className="h4 mb-2">Your cart is empty</div>
            <div className="cart-muted mb-3">Add fresh produce to get started.</div>
            <Link to="/">
              <Button variant="success" className="d-inline-flex align-items-center gap-2">
                Browse products <FaArrowRight />
              </Button>
            </Link>
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-3">
          <Col lg={8}>
            <div className="d-flex flex-column gap-3">
              {items.map((p) => {
                const qty = p.qty || 1
                const lineTotal = Number(p.price) * qty
                const setQty = (nextQty) => dispatch(setCartQty(p.id, Math.max(1, nextQty)))
                return (
                  <Card key={p.id} className="cart-item">
                    <Card.Body className="p-3 p-md-4">
                      <div className="d-flex gap-3">
                        <div className="cart-thumb">
                          {p.image ? <img src={p.image} alt={p.name} /> : null}
                        </div>
                        <div className="flex-grow-1" style={{ minWidth: 0 }}>
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <div style={{ minWidth: 0 }}>
                              <div className="fw-bold text-truncate">{p.name}</div>
                              <div className="cart-muted small">
                                {p.category || 'Agricultural'}{p.crop_type ? ` • ${p.crop_type}` : ''}
                              </div>
                              <div className="mt-2 d-flex align-items-center gap-2 flex-wrap">
                                <span className="cart-muted small">Price</span>
                                <span className="fw-bold text-success">₹ {Number(p.price).toFixed(2)}</span>
                                {p.stock === false && <Badge bg="danger">Out of stock</Badge>}
                              </div>
                            </div>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => dispatch(removeFromCart(p.id))}
                              className="d-inline-flex align-items-center gap-2"
                            >
                              <FaTrash /> Remove
                            </Button>
                          </div>

                          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mt-3">
                            <div className="d-flex align-items-center gap-2">
                              <span className="cart-muted small">Quantity</span>
                              <div className="qty-stepper">
                                <button
                                  type="button"
                                  onClick={() => setQty(qty - 1)}
                                  aria-label="Decrease quantity"
                                  disabled={qty <= 1}
                                >
                                  <FaMinus />
                                </button>
                                <input
                                  value={qty}
                                  onChange={(e) => setQty(Number(e.target.value))}
                                  inputMode="numeric"
                                />
                                <button
                                  type="button"
                                  onClick={() => setQty(qty + 1)}
                                  aria-label="Increase quantity"
                                >
                                  <FaPlus />
                                </button>
                              </div>
                            </div>
                            <div className="text-md-end">
                              <div className="cart-muted small">Line total</div>
                              <div className="fw-bold">₹ {lineTotal.toFixed(2)}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                )
              })}
            </div>
          </Col>

          <Col lg={4}>
            <div className="summary-sticky">
              <Card className="cart-card">
                <Card.Body className="p-3 p-md-4">
                  <div className="h5 mb-3">Order summary</div>
                  <ListGroup variant="flush">
                    <ListGroup.Item className="d-flex justify-content-between px-0">
                      <span className="cart-muted">Subtotal</span>
                      <strong>₹ {totals.subtotal.toFixed(2)}</strong>
                    </ListGroup.Item>
                    <ListGroup.Item className="d-flex justify-content-between px-0">
                      <span className="cart-muted">Shipping</span>
                      <strong>{totals.shipping === 0 ? 'Free' : `₹ ${totals.shipping.toFixed(2)}`}</strong>
                    </ListGroup.Item>
                    <ListGroup.Item className="d-flex justify-content-between px-0">
                      <span className="fw-bold">Total</span>
                      <span className="fw-bold text-success">₹ {totals.grandTotal.toFixed(2)}</span>
                    </ListGroup.Item>
                  </ListGroup>

                  {totals.subtotal > 0 && totals.subtotal < 500 && (
                    <Alert variant="info" className="mt-3 mb-3">
                      Add <strong>₹ {(500 - totals.subtotal).toFixed(2)}</strong> more for free shipping.
                    </Alert>
                  )}

                  <Button
                    variant="success"
                    size="lg"
                    className="w-100 d-inline-flex align-items-center justify-content-center gap-2"
                    onClick={goToCheckout}
                  >
                    Proceed to payment <FaArrowRight />
                  </Button>

                  <div className="cart-muted small mt-2 text-center">
                    Secure payments • Verified farmers • Transparent pricing
                  </div>
                </Card.Body>
              </Card>
            </div>
          </Col>
        </Row>
      )}
    </div>
  )
}
