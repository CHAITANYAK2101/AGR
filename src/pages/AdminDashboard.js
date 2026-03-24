import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Container, Row, Col, Card, Button, Badge, Alert, Collapse } from 'react-bootstrap'
import { useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import {
  FaShieldAlt,
  FaBoxOpen,
  FaTractor,
  FaHome,
  FaClipboardList,
  FaDatabase,
  FaSearch,
  FaUsers,
} from 'react-icons/fa'

/**
 * Platform operator hub (Profile.role === ADMIN).
 * Shopper Compare/Cart/Dashboard routes are not used as primary navigation — see Navbar.
 */
export default function AdminDashboard() {
  const history = useHistory()
  const { userInfo } = useSelector((state) => state.userLoginReducer || {})
  const [showDevHint, setShowDevHint] = useState(false)

  if (!userInfo) {
    history.push('/login')
    return null
  }
  if (userInfo.role !== 'ADMIN') {
    history.push('/')
    return null
  }

  const djangoAdminBase =
    (typeof process !== 'undefined' && process.env && process.env.REACT_APP_API_HOST) || ''
  const djangoAdminHref = djangoAdminBase ? `${djangoAdminBase.replace(/\/$/, '')}/admin/` : null

  return (
    <Container className="py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1 d-flex align-items-center gap-2">
            <FaShieldAlt className="text-success" /> Admin console
          </h1>
          <p className="text-muted mb-0">
            Operational control — orders, catalog, inventory, and marketplace data (via APIs in this app).
            <br />
            <span className="small">
              Signed in as <strong>{userInfo.username}</strong> <Badge bg="dark">ADMIN</Badge>
            </span>
          </p>
        </div>
        <Link to="/">
          <Button variant="outline-secondary">
            <FaHome className="me-2" />
            Open catalog
          </Button>
        </Link>
      </div>

      <Alert variant="secondary" className="border-0 small mb-3 py-2">
        <FaSearch className="me-1 opacity-75" />
        Use the <strong>dark admin bar</strong> for Console, <strong>Users</strong>, Orders, Operations, and Catalog. New
        seller listings are created by <strong>farmer</strong> accounts only — you moderate via Catalog (edit/stock).
        Compare / Cart are under your profile for <em>storefront QA</em>.
      </Alert>

      <div className="mb-3">
        <Button variant="link" className="p-0 small text-muted" onClick={() => setShowDevHint(!showDevHint)}>
          {showDevHint ? 'Hide' : 'Show'} dev setup (seed admin user)
        </Button>
        <Collapse in={showDevHint}>
          <div>
            <Alert variant="info" className="border-0 shadow-sm mt-2 small mb-0">
              Create the app-admin account with{' '}
              <code className="user-select-all">python manage.py ensure_app_admin</code> — default{' '}
              <code>agrocart_admin</code> / <code>AgroCart!Admin2025</code>. Change in production.
            </Alert>
          </div>
        </Collapse>
      </div>

      <Row className="g-3">
        <Col md={6} lg={4}>
          <Card className="h-100 shadow-sm border-success">
            <Card.Body className="d-flex flex-column">
              <Card.Title className="text-success d-flex align-items-center gap-2">
                <FaClipboardList /> Orders &amp; logistics
              </Card.Title>
              <Card.Text className="text-muted flex-grow-1 small">
                All customer orders, delivery flags, seller pipeline (toggle seller view on the orders page).
              </Card.Text>
              <Link to="/all-orders/">
                <Button variant="success" className="w-100">
                  <FaBoxOpen className="me-2" />
                  Orders hub
                </Button>
              </Link>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={4}>
          <Card className="h-100 shadow-sm border-success">
            <Card.Body className="d-flex flex-column">
              <Card.Title className="text-success d-flex align-items-center gap-2">
                <FaUsers /> Accounts
              </Card.Title>
              <Card.Text className="text-muted flex-grow-1 small">
                View all registered users, set Buyer / Farmer / Admin roles, and activate or suspend accounts (safeguards
                for the last admin).
              </Card.Text>
              <Link to="/admin/users">
                <Button variant="outline-success" className="w-100">
                  <FaUsers className="me-2" />
                  Manage users
                </Button>
              </Link>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={4}>
          <Card className="h-100 shadow-sm border-success">
            <Card.Body className="d-flex flex-column">
              <Card.Title className="text-success d-flex align-items-center gap-2">
                <FaTractor /> Operations &amp; inventory
              </Card.Title>
              <Card.Text className="text-muted flex-grow-1 small">
                Platform-wide products, stock, bulk updates, and seller order tools (scoped to all sellers).
              </Card.Text>
              <Link to="/farmer">
                <Button variant="success" className="w-100">
                  <FaTractor className="me-2" />
                  Operations dashboard
                </Button>
              </Link>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={4}>
          <Card className="h-100 shadow-sm border-dark">
            <Card.Body className="d-flex flex-column">
              <Card.Title className="d-flex align-items-center gap-2">
                <FaDatabase className="text-secondary" /> Database (Django Admin)
              </Card.Title>
              <Card.Text className="text-muted flex-grow-1 small">
                Raw tables, users, and models are managed in <strong>Django Admin</strong> (requires a Django superuser,
                separate from this app-admin role).
              </Card.Text>
              {djangoAdminHref ? (
                <Button variant="outline-dark" className="w-100" href={djangoAdminHref} target="_blank" rel="noopener noreferrer">
                  Open Django Admin
                </Button>
              ) : (
                <p className="small text-muted mb-0">
                  Set <code>REACT_APP_API_HOST</code> to your API origin (e.g. <code>http://127.0.0.1:8000</code>) to
                  enable a button, or open <code>/admin/</code> on the backend URL in your browser.
                </p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}
