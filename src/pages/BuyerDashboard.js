import React, { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Container, Row, Col, Card, Button, Badge, Alert } from 'react-bootstrap'
import { FaShoppingBasket, FaBalanceScale, FaShoppingCart, FaList, FaLeaf, FaSeedling, FaRupeeSign, FaBoxOpen } from 'react-icons/fa'
import { useDispatch, useSelector } from 'react-redux'
import { getAllOrders } from '../actions/userActions'
import '../styles/buyerDashboard.css'

export default function BuyerDashboard() {
  const dispatch = useDispatch()
  const { userInfo } = useSelector(state => state.userLoginReducer || {})
  const { items: cartItems = [] } = useSelector(state => state.cartReducer || {})
  const { items: compareItems = [] } = useSelector(state => state.compareReducer || {})
  const getAllOrdersReducer = useSelector(state => state.getAllOrdersReducer || { orders: [] })
  const { orders = [], loading: ordersLoading, error: ordersError } = getAllOrdersReducer

  useEffect(() => {
    if (userInfo) dispatch(getAllOrders())
  }, [dispatch, userInfo])

  const totals = useMemo(() => {
    const subtotal = cartItems.reduce((acc, it) => acc + (Number(it.price) * (it.qty || 1)), 0)
    return { subtotal, count: cartItems.length }
  }, [cartItems])

  const myOrders = useMemo(() => {
    const list = (orders || []).slice()
    if (!userInfo?.id) return list
    // Ensure we only count the logged-in user's purchases, even if an endpoint returns broader data.
    return list.filter(o => String(o.user) === String(userInfo.id))
  }, [orders, userInfo])

  const lastOrders = useMemo(
    () => myOrders.slice().sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 3),
    [myOrders]
  )

  return (
    <Container className="buyer-dashboard py-3 py-md-4">
      <Card className="bd-hero mb-3 mb-md-4">
        <Card.Body className="p-3 p-md-4">
          <Row className="align-items-center g-3">
            <Col md={8}>
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="bd-chip"><FaLeaf /> Fresh market</span>
                <span className="bd-chip"><FaSeedling /> Smart buying</span>
              </div>
              <div className="h3 mb-1 text-success fw-bold">Buyer Dashboard</div>
              <div className="text-muted">Discover, compare, and purchase quality agricultural products.</div>
            </Col>
            <Col md={4} className="text-md-end">
              <Link to="/">
                <Button variant="success">Explore products</Button>
              </Link>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Row className="g-3 mb-3 mb-md-4">
        <Col md={4}>
          <Card className="bd-kpi h-100">
            <Card.Body className="d-flex align-items-center gap-3">
              <div className="bd-kpi-icon bd-icon-green"><FaShoppingCart /></div>
              <div>
                <div className="bd-kpi-label">Cart items</div>
                <div className="bd-kpi-value">{totals.count}</div>
                <div className="text-muted small">Subtotal: ₹{totals.subtotal.toFixed(2)}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="bd-kpi h-100">
            <Card.Body className="d-flex align-items-center gap-3">
              <div className="bd-kpi-icon bd-icon-slate"><FaBalanceScale /></div>
              <div>
                <div className="bd-kpi-label">Compare list</div>
                <div className="bd-kpi-value">{compareItems.length}</div>
                <div className="text-muted small">Shortlist products to decide faster.</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="bd-kpi h-100">
            <Card.Body className="d-flex align-items-center gap-3">
              <div className="bd-kpi-icon bd-icon-earth"><FaBoxOpen /></div>
              <div>
                <div className="bd-kpi-label">My Orders</div>
                <div className="bd-kpi-value">{ordersLoading ? '…' : myOrders.length}</div>
                <div className="text-muted small">Your recent purchase activity.</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {ordersError && <Alert variant="warning">{ordersError}</Alert>}

      <Row className="g-3">
        <Col lg={8}>
          <Card className="bd-panel">
            <Card.Header className="bg-white border-0 d-flex justify-content-between align-items-center">
              <div className="fw-bold text-success d-flex align-items-center gap-2">
                <FaList /> Quick actions
              </div>
              <Badge bg="success">Fast checkout</Badge>
            </Card.Header>
            <Card.Body className="p-3 p-md-4">
              <Row className="g-3">
                <Col md={6}>
                  <Card className="bd-action h-100">
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="text-success d-flex align-items-center gap-2">
                        <FaShoppingBasket /> Browse Products
                      </Card.Title>
                      <Card.Text className="flex-grow-1 text-muted">
                        Explore fresh produce, dairy, grains and more.
                      </Card.Text>
                      <Link to="/">
                        <Button variant="success">Shop now</Button>
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="bd-action h-100">
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="text-success d-flex align-items-center gap-2">
                        <FaBalanceScale /> Compare
                      </Card.Title>
                      <Card.Text className="flex-grow-1 text-muted">
                        Compare nutrition, price, and attributes side-by-side.
                      </Card.Text>
                      <Link to="/compare">
                        <Button variant="outline-success">Open compare</Button>
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="bd-action h-100">
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="text-success d-flex align-items-center gap-2">
                        <FaShoppingCart /> Cart
                      </Card.Title>
                      <Card.Text className="flex-grow-1 text-muted">
                        Review your items and proceed to payment.
                      </Card.Text>
                      <Link to="/cart">
                        <Button variant="outline-success">View cart</Button>
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="bd-action h-100">
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="text-success d-flex align-items-center gap-2">
                        <FaRupeeSign /> Orders
                      </Card.Title>
                      <Card.Text className="flex-grow-1 text-muted">
                        Track deliveries and view your order history.
                      </Card.Text>
                      <Link to="/all-orders/">
                        <Button variant="outline-success">My orders</Button>
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="bd-panel h-100">
            <Card.Header className="bg-white border-0 fw-bold text-success d-flex align-items-center gap-2">
              <FaBoxOpen /> Recent orders
            </Card.Header>
            <Card.Body className="p-3 p-md-4">
              {!lastOrders.length ? (
                <div className="text-muted">No orders yet. Start shopping to place your first order.</div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {lastOrders.map(o => (
                    <Card key={o.id} className="bd-order">
                      <Card.Body className="p-3">
                        <div className="d-flex justify-content-between">
                          <div className="fw-bold">Order #{o.id}</div>
                          <Badge bg={
                            o.status === 'DELIVERED' ? 'success' :
                            o.status === 'SHIPPED' ? 'primary' :
                            o.status === 'PROCESSING' ? 'warning' : 'secondary'
                          }>
                            {o.status}
                          </Badge>
                        </div>
                        <div className="text-muted small mt-1">
                          {o.items?.[0]?.name ? `Item: ${o.items[0].name}${o.items.length > 1 ? ` +${o.items.length - 1}` : ''}` : 'Items'}
                        </div>
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}