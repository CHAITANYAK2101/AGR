import React, { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useHistory } from 'react-router-dom'
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap'
import { FaSeedling, FaShoppingBasket, FaShoppingCart, FaBalanceScale, FaList, FaTractor, FaWarehouse, FaCalendarAlt, FaExchangeAlt } from 'react-icons/fa'

const MODE_KEY = 'activeMode'

export default function DashboardPage() {
  const history = useHistory()
  const { userInfo } = useSelector(state => state.userLoginReducer || {})

  const isFarmer = userInfo?.role === 'FARMER'

  const initialMode = useMemo(() => {
    const stored = localStorage.getItem(MODE_KEY)
    if (stored === 'buyer' || stored === 'farmer') return stored
    return isFarmer ? 'farmer' : 'buyer'
  }, [isFarmer])

  const [mode, setMode] = useState(initialMode)

  useEffect(() => {
    if (!userInfo) {
      history.push('/login')
      return
    }
    // Keep mode valid
    if (!isFarmer && mode !== 'buyer') setMode('buyer')
  }, [userInfo, history, isFarmer, mode])

  const setActiveMode = (next) => {
    const safe = next === 'farmer' ? 'farmer' : 'buyer'
    localStorage.setItem(MODE_KEY, safe)
    setMode(safe)
  }

  return (
    <Container className="py-4">
      <Card className="shadow-sm border-success mb-4">
        <Card.Body className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <div className="text-success fw-bold d-flex align-items-center gap-2">
              <FaSeedling /> Dashboard
            </div>
            <div className="text-muted small">
              {isFarmer
                ? 'Switch between buying and farm management.'
                : 'Your shopping tools in one place.'}
            </div>
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {isFarmer && (
              <>
                <Badge bg={mode === 'buyer' ? 'success' : 'secondary'} style={{ cursor: 'pointer' }} onClick={() => setActiveMode('buyer')}>
                  Buyer Mode
                </Badge>
                <Badge bg={mode === 'farmer' ? 'success' : 'secondary'} style={{ cursor: 'pointer' }} onClick={() => setActiveMode('farmer')}>
                  Farmer Mode
                </Badge>
                <span className="text-muted small d-flex align-items-center gap-1">
                  <FaExchangeAlt /> quick switch
                </span>
              </>
            )}
          </div>
        </Card.Body>
      </Card>

      {mode === 'buyer' && (
        <Row className="g-3">
          <Col md={3}>
            <Card className="h-100 shadow-sm border-success">
              <Card.Body className="d-flex flex-column">
                <Card.Title className="text-success d-flex align-items-center gap-2">
                  <FaShoppingBasket /> Browse Products
                </Card.Title>
                <Card.Text className="flex-grow-1 text-muted">
                  Explore fresh produce and agri goods.
                </Card.Text>
                <Link to="/">
                  <Button variant="success">Shop Now</Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="h-100 shadow-sm border-success">
              <Card.Body className="d-flex flex-column">
                <Card.Title className="text-success d-flex align-items-center gap-2">
                  <FaBalanceScale /> Compare
                </Card.Title>
                <Card.Text className="flex-grow-1 text-muted">
                  Compare products and pick the best.
                </Card.Text>
                <Link to="/compare">
                  <Button variant="outline-success">Compare</Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="h-100 shadow-sm border-success">
              <Card.Body className="d-flex flex-column">
                <Card.Title className="text-success d-flex align-items-center gap-2">
                  <FaShoppingCart /> Cart
                </Card.Title>
                <Card.Text className="flex-grow-1 text-muted">
                  Review items and checkout quickly.
                </Card.Text>
                <Link to="/cart">
                  <Button variant="outline-success">View Cart</Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="h-100 shadow-sm border-success">
              <Card.Body className="d-flex flex-column">
                <Card.Title className="text-success d-flex align-items-center gap-2">
                  <FaList /> Orders
                </Card.Title>
                <Card.Text className="flex-grow-1 text-muted">
                  Track purchases and deliveries.
                </Card.Text>
                <Link to="/all-orders/">
                  <Button variant="outline-success">My Orders</Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
          {isFarmer && (
            <Col md={12}>
              <Card className="shadow-sm border-success">
                <Card.Body className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
                  <div className="text-muted">
                    You’re logged in as a farmer — switch to <strong>Farmer Mode</strong> to manage products and orders.
                  </div>
                  <Button variant="success" onClick={() => setActiveMode('farmer')}>
                    Go to Farmer Mode
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          )}
        </Row>
      )}

      {mode === 'farmer' && isFarmer && (
        <Row className="g-3">
          <Col md={4}>
            <Card className="h-100 shadow-sm border-success">
              <Card.Body className="d-flex flex-column">
                <Card.Title className="text-success d-flex align-items-center gap-2">
                  <FaTractor /> Farmer Dashboard
                </Card.Title>
                <Card.Text className="flex-grow-1 text-muted">
                  Revenue, low stock, orders and product controls.
                </Card.Text>
                <Link to="/farmer">
                  <Button variant="success">Open Dashboard</Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="h-100 shadow-sm border-success">
              <Card.Body className="d-flex flex-column">
                <Card.Title className="text-success d-flex align-items-center gap-2">
                  <FaWarehouse /> Inventory
                </Card.Title>
                <Card.Text className="flex-grow-1 text-muted">
                  Add products, update stock, bulk actions.
                </Card.Text>
                <Link to="/farmer">
                  <Button variant="outline-success">Manage Inventory</Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="h-100 shadow-sm border-success">
              <Card.Body className="d-flex flex-column">
                <Card.Title className="text-success d-flex align-items-center gap-2">
                  <FaCalendarAlt /> Harvest Tools
                </Card.Title>
                <Card.Text className="flex-grow-1 text-muted">
                  Crop advice and harvest planning.
                </Card.Text>
                <Link to="/harvest-calendar">
                  <Button variant="outline-success">Open Calendar</Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
          <Col md={12}>
            <Card className="shadow-sm border-success">
              <Card.Body className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
                <div className="text-muted">
                  Want to buy products too? Switch to <strong>Buyer Mode</strong> anytime.
                </div>
                <Button variant="outline-success" onClick={() => setActiveMode('buyer')}>
                  Switch to Buyer Mode
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  )
}

