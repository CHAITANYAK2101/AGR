import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Container, Row, Col, Card, Button, Table, Badge, Modal, Form, Alert, InputGroup } from 'react-bootstrap'
import { FaPlus, FaList, FaCalendarAlt, FaShoppingCart, FaBox, FaWarehouse, FaSearch, FaArrowUp, FaArrowDown, FaTrash, FaSave, FaLeaf, FaSeedling, FaRupeeSign, FaExclamationTriangle, FaStar } from 'react-icons/fa'
import { useDispatch, useSelector } from 'react-redux'
import { getFarmerOrders } from '../actions/userActions'
import { getFarmerProducts, updateProductStock } from '../actions/productActions'
import { UPDATE_PRODUCT_STOCK_RESET } from '../constants'
import axios from 'axios'
import '../styles/farmerDashboard.css'

export default function FarmerDashboard() {
  const dispatch = useDispatch()
  
  const [showStockModal, setShowStockModal] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [newStock, setNewStock] = useState('')
  const [summary, setSummary] = useState(null)
  const [summaryError, setSummaryError] = useState('')
  const [summaryLoading, setSummaryLoading] = useState(false)

  const [productQuery, setProductQuery] = useState('')
  const [stockFilter, setStockFilter] = useState('ALL') // ALL | IN | OUT | LOW
  const [sortKey, setSortKey] = useState('NEWEST') // NEWEST | PRICE | QTY | NAME
  const [sortDir, setSortDir] = useState('DESC') // ASC | DESC
  const [page, setPage] = useState(1)
  const pageSize = 8

  const [selectedIds, setSelectedIds] = useState([])
  const [bulkPrice, setBulkPrice] = useState('')
  const [bulkQty, setBulkQty] = useState('')
  const [bulkLoading, setBulkLoading] = useState(false)
  const [bulkError, setBulkError] = useState('')

  const [inlineEdits, setInlineEdits] = useState({}) // { [id]: { price, qty } }
  const [orderStatusUpdating, setOrderStatusUpdating] = useState(false)
  const [orderStatusError, setOrderStatusError] = useState('')
  
  const userLoginReducer = useSelector(state => state.userLoginReducer)
  const { userInfo } = userLoginReducer
  const isPlatformAdmin = userInfo?.role === 'ADMIN'
  
  const getFarmerOrdersReducer = useSelector(state => state.getFarmerOrdersReducer)
  const { orders, loading } = getFarmerOrdersReducer

  const farmerProductsReducer = useSelector(state => state.farmerProductsReducer)
  const { products, loading: loadingProducts } = farmerProductsReducer

  const updateProductStockReducer = useSelector(state => state.updateProductStockReducer)
  const { loading: updatingStock, success: stockUpdateSuccess, error: stockUpdateError } = updateProductStockReducer

  const authConfig = useMemo(() => ({
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userInfo?.token}`
    }
  }), [userInfo])

  useEffect(() => {
    if (userInfo) {
      dispatch(getFarmerOrders())
      dispatch(getFarmerProducts())
    }
  }, [dispatch, userInfo])

  useEffect(() => {
    const loadSummary = async () => {
      if (!userInfo?.token) return
      setSummaryError('')
      setSummaryLoading(true)
      try {
        const { data } = await axios.get('/api/farmer-dashboard-summary/?low_stock_threshold=5', authConfig)
        setSummary(data)
      } catch (e) {
        setSummaryError(e?.response?.data?.detail || e.message || 'Failed to load summary')
        setSummary(null)
      } finally {
        setSummaryLoading(false)
      }
    }
    loadSummary()
  }, [userInfo, authConfig])

  useEffect(() => {
    if (stockUpdateSuccess) {
      setShowStockModal(false)
      setSelectedProduct(null)
      setNewStock('')
      dispatch({ type: UPDATE_PRODUCT_STOCK_RESET })
      dispatch(getFarmerProducts()) // Refresh products list
      // refresh summary too
      if (userInfo?.token) {
        axios.get('/api/farmer-dashboard-summary/?low_stock_threshold=5', authConfig)
          .then(({ data }) => setSummary(data))
          .catch(() => {})
      }
    }
  }, [stockUpdateSuccess, dispatch])

  const handleStockUpdate = (product) => {
    setSelectedProduct(product)
    setNewStock(product.available_quantity || 0)
    setShowStockModal(true)
  }

  const handleStockSubmit = (e) => {
    e.preventDefault()
    if (selectedProduct && newStock !== '') {
      dispatch(updateProductStock(selectedProduct.id, parseInt(newStock)))
    }
  }

  const filteredProducts = useMemo(() => {
    const list = (products || []).slice()
    const q = productQuery.trim().toLowerCase()
    let out = list
    if (q) {
      out = out.filter(p =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.crop_type || '').toLowerCase().includes(q)
      )
    }
    if (stockFilter === 'IN') out = out.filter(p => p.stock)
    if (stockFilter === 'OUT') out = out.filter(p => !p.stock)
    if (stockFilter === 'LOW') out = out.filter(p => (p.available_quantity ?? 0) <= 5)

    const dir = sortDir === 'ASC' ? 1 : -1
    const getQty = (p) => Number(p.available_quantity ?? 0)
    const getPrice = (p) => Number(p.price ?? 0)
    out.sort((a, b) => {
      if (sortKey === 'PRICE') return (getPrice(a) - getPrice(b)) * dir
      if (sortKey === 'QTY') return (getQty(a) - getQty(b)) * dir
      if (sortKey === 'NAME') return ((a.name || '').localeCompare(b.name || '')) * dir
      // NEWEST default: higher id first
      return (Number(a.id) - Number(b.id)) * dir
    })
    return out
  }, [products, productQuery, stockFilter, sortKey, sortDir])

  const pagedProducts = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredProducts.slice(start, start + pageSize)
  }, [filteredProducts, page])

  useEffect(() => {
    setPage(1)
  }, [productQuery, stockFilter, sortKey, sortDir])

  const toggleSelectAllOnPage = (checked) => {
    const idsOnPage = pagedProducts.map(p => p.id)
    if (checked) {
      setSelectedIds(prev => Array.from(new Set([...prev, ...idsOnPage])))
    } else {
      setSelectedIds(prev => prev.filter(id => !idsOnPage.includes(id)))
    }
  }

  const toggleSelectOne = (id, checked) => {
    setSelectedIds(prev => checked ? Array.from(new Set([...prev, id])) : prev.filter(x => x !== id))
  }

  const doBulkUpdate = async () => {
    setBulkError('')
    if (!selectedIds.length) return
    const updates = {}
    if (bulkPrice !== '') updates.price = bulkPrice
    if (bulkQty !== '') updates.available_quantity = bulkQty
    if (!Object.keys(updates).length) {
      setBulkError('Enter price and/or quantity for bulk update.')
      return
    }
    setBulkLoading(true)
    try {
      await axios.post('/api/farmer-bulk-products-update/', { product_ids: selectedIds, updates }, authConfig)
      setBulkPrice('')
      setBulkQty('')
      setSelectedIds([])
      dispatch(getFarmerProducts())
      const { data } = await axios.get('/api/farmer-dashboard-summary/?low_stock_threshold=5', authConfig)
      setSummary(data)
    } catch (e) {
      setBulkError(e?.response?.data?.detail || e.message || 'Bulk update failed')
    } finally {
      setBulkLoading(false)
    }
  }

  const doBulkDelete = async () => {
    setBulkError('')
    if (!selectedIds.length) return
    if (!window.confirm(`Delete ${selectedIds.length} product(s)? This cannot be undone.`)) return
    setBulkLoading(true)
    try {
      await axios.post('/api/farmer-bulk-products-delete/', { product_ids: selectedIds }, authConfig)
      setSelectedIds([])
      dispatch(getFarmerProducts())
      const { data } = await axios.get('/api/farmer-dashboard-summary/?low_stock_threshold=5', authConfig)
      setSummary(data)
    } catch (e) {
      setBulkError(e?.response?.data?.detail || e.message || 'Bulk delete failed')
    } finally {
      setBulkLoading(false)
    }
  }

  const saveInline = async (product) => {
    const edit = inlineEdits[product.id]
    if (!edit) return
    const updates = {}
    if (edit.price !== undefined && edit.price !== '') updates.price = edit.price
    if (edit.qty !== undefined && edit.qty !== '') updates.available_quantity = edit.qty
    if (!Object.keys(updates).length) return
    setBulkError('')
    setBulkLoading(true)
    try {
      await axios.post('/api/farmer-bulk-products-update/', { product_ids: [product.id], updates }, authConfig)
      setInlineEdits(prev => {
        const next = { ...prev }
        delete next[product.id]
        return next
      })
      dispatch(getFarmerProducts())
      const { data } = await axios.get('/api/farmer-dashboard-summary/?low_stock_threshold=5', authConfig)
      setSummary(data)
    } catch (e) {
      setBulkError(e?.response?.data?.detail || e.message || 'Save failed')
    } finally {
      setBulkLoading(false)
    }
  }

  const updateOrderStatus = async (orderId, status) => {
    setOrderStatusError('')
    setOrderStatusUpdating(true)
    try {
      await axios.put(`/api/farmer-order-status/${orderId}/`, { status }, authConfig)
      dispatch(getFarmerOrders())
      const { data } = await axios.get('/api/farmer-dashboard-summary/?low_stock_threshold=5', authConfig)
      setSummary(data)
    } catch (e) {
      setOrderStatusError(e?.response?.data?.detail || e.message || 'Failed to update order status')
    } finally {
      setOrderStatusUpdating(false)
    }
  }

  const lowStockList = useMemo(() => {
    const list = (products || [])
      .filter(p => (p.available_quantity ?? 0) <= (summary?.low_stock_threshold ?? 5))
      .sort((a, b) => (Number(a.available_quantity ?? 0) - Number(b.available_quantity ?? 0)))
    return list.slice(0, 5)
  }, [products, summary])

  const seasonTip = useMemo(() => {
    const m = new Date().getMonth() + 1
    if ([6, 7, 8, 9].includes(m)) return { title: 'Monsoon care', body: 'Watch for fungal risks and ensure good drainage.' }
    if ([10, 11, 12].includes(m)) return { title: 'Harvest & storage', body: 'Focus on post-harvest handling and cold storage where possible.' }
    if ([1, 2, 3].includes(m)) return { title: 'Planning window', body: 'Review demand, adjust prices, and plan next sowing.' }
    return { title: 'Summer heat', body: 'Irrigation timing and shade can reduce heat stress.' }
  }, [])

  return (
    <Container className="py-3 py-md-4 farmer-dashboard">
      {isPlatformAdmin && (
        <Alert variant="info" className="mb-3 border-0 shadow-sm">
          <strong>Administrator view:</strong> metrics and tables below include <em>all</em> products and marketplace
          orders — not only one farm. Use <Link to="/admin">Admin console</Link> for shortcuts.
        </Alert>
      )}
      <Card className="fd-hero mb-3 mb-md-4">
        <Card.Body className="p-3 p-md-4">
          <Row className="align-items-center g-3">
            <Col md={8}>
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="fd-chip"><FaLeaf /> Farm Ops</span>
                <span className="fd-chip"><FaSeedling /> {seasonTip.title}</span>
              </div>
              <div className="fd-hero-title h3 mb-1 text-success">
                Welcome{userInfo?.username ? `, ${userInfo.username}` : ''} —{' '}
                {isPlatformAdmin ? 'Operations (platform)' : 'Farmer Dashboard'}
              </div>
              <div className="fd-muted">{seasonTip.body}</div>
            </Col>
            <Col md={4} className="text-md-end">
              <div className="d-flex justify-content-md-end gap-2 flex-wrap">
                {isPlatformAdmin ? (
                  <Link to="/admin">
                    <Button variant="outline-success" className="d-inline-flex align-items-center gap-2">
                      <FaLeaf /> Admin console
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/new-product/">
                      <Button variant="success" className="d-inline-flex align-items-center gap-2">
                        <FaPlus /> Add Product
                      </Button>
                    </Link>
                    <Link to="/harvest-calendar">
                      <Button variant="outline-success" className="d-inline-flex align-items-center gap-2">
                        <FaCalendarAlt /> Calendar
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* KPIs */}
      <Row className="g-3 mb-3 mb-md-4">
        <Col md={3}>
          <Card className="fd-kpi h-100">
            <Card.Body className="d-flex align-items-center gap-3">
              <div className="fd-kpi-icon fd-icon-green"><FaRupeeSign /></div>
              <div>
                <div className="fd-kpi-label">Total Revenue</div>
                <div className="fd-kpi-value text-success">{summaryLoading ? '…' : `₹${summary?.total_revenue ?? 0}`}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="fd-kpi h-100">
            <Card.Body className="d-flex align-items-center gap-3">
              <div className="fd-kpi-icon fd-icon-slate"><FaShoppingCart /></div>
              <div>
                <div className="fd-kpi-label">Orders</div>
                <div className="fd-kpi-value">{summaryLoading ? '…' : (summary?.total_orders ?? 0)}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="fd-kpi h-100">
            <Card.Body className="d-flex align-items-center gap-3">
              <div className="fd-kpi-icon fd-icon-earth"><FaBox /></div>
              <div>
                <div className="fd-kpi-label">Products</div>
                <div className="fd-kpi-value">{summaryLoading ? '…' : (summary?.total_products ?? 0)}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="fd-kpi h-100">
            <Card.Body className="d-flex align-items-center gap-3">
              <div className="fd-kpi-icon fd-icon-amber"><FaExclamationTriangle /></div>
              <div>
                <div className="fd-kpi-label">Low Stock (≤ {summary?.low_stock_threshold ?? 5})</div>
                <div className="fd-kpi-value text-danger">{summaryLoading ? '…' : (summary?.low_stock_products ?? 0)}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      {summaryError && <Alert variant="warning">{summaryError}</Alert>}
      {orderStatusError && <Alert variant="danger">{orderStatusError}</Alert>}
      {bulkError && <Alert variant="danger">{bulkError}</Alert>}

      {/* Top product + Low stock spotlight */}
      <Row className="g-3 mb-3 mb-md-4">
        <Col lg={6}>
          <Card className="fd-panel h-100">
            <Card.Header className="bg-white">
              <div className="d-flex align-items-center justify-content-between">
                <div className="fw-bold text-success d-flex align-items-center gap-2">
                  <FaStar /> Top Product
                </div>
                <span className="fd-chip">By revenue</span>
              </div>
            </Card.Header>
            <Card.Body>
              {summary?.top_product ? (
                <div className="d-flex align-items-center gap-3">
                  <div className="fd-thumb" style={{ width: 56, height: 56, borderRadius: 16 }}>
                    {summary.top_product.image ? <img src={summary.top_product.image} alt={summary.top_product.name} /> : null}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="fw-bold text-truncate">{summary.top_product.name}</div>
                    <div className="fd-muted small">Revenue: <span className="text-success fw-bold">₹{summary.top_product.revenue}</span></div>
                    <div className="mt-2">
                      <Link to={`/product/${summary.top_product.id}/`}>
                        <Button size="sm" variant="outline-success">View product</Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="fd-muted">No sales data yet. Once orders come in, your top product will appear here.</div>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="fd-panel h-100">
            <Card.Header className="bg-white">
              <div className="d-flex align-items-center justify-content-between">
                <div className="fw-bold text-danger d-flex align-items-center gap-2">
                  <FaExclamationTriangle /> Low Stock
                </div>
                <span className="fd-chip">Restock priority</span>
              </div>
            </Card.Header>
            <Card.Body>
              {lowStockList.length ? (
                <div className="d-flex flex-column gap-2">
                  {lowStockList.map(p => (
                    <div key={p.id} className="d-flex align-items-center justify-content-between gap-2">
                      <div className="fd-product-pill">
                        <div className="fd-thumb">
                          {p.image ? <img src={p.image} alt={p.name} /> : null}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="fw-bold text-truncate">{p.name}</div>
                          <div className="small fd-muted">{p.category || 'Agricultural'}{p.crop_type ? ` • ${p.crop_type}` : ''}</div>
                        </div>
                      </div>
                      <div className="text-end">
                        <span className="badge fd-badge-low">Qty: {p.available_quantity ?? 0}</span>
                        <div className="mt-1">
                          <Button size="sm" variant="success" onClick={() => handleStockUpdate(p)}>Restock</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="fd-muted">Great news — no low stock items right now.</div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Orders Section */}
      <Row className="mt-4">
        <Col>
          <Card className="fd-panel">
            <Card.Header className="bg-white">
              <h4 className="mb-0">
                <span className="text-success d-inline-flex align-items-center gap-2">
                  <FaShoppingCart /> Recent Orders
                </span>
              </h4>
            </Card.Header>
            <Card.Body>
              {loading ? (
                <p>Loading orders...</p>
              ) : orders && orders.length > 0 ? (
                <Table responsive bordered hover className="fd-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Product</th>
                      <th>Quantity</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 10).map(order => (
                      <tr key={order.id}>
                        <td>{order.id}</td>
                        <td>{order.name}</td>
                        <td>
                          {order.items && order.items.map(item => (
                            <div key={`${order.id}-${item.product_id || item.name}`}>{item.name}</div>
                          ))}
                        </td>
                        <td>
                          {order.items && order.items.map(item => (
                            <div key={`${order.id}-${item.product_id || item.name}`}>{item.quantity}</div>
                          ))}
                        </td>
                        <td>
                          <Form.Control
                            as="select"
                            size="sm"
                            value={order.status}
                            disabled={orderStatusUpdating}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="PROCESSING">PROCESSING</option>
                            <option value="SHIPPED">SHIPPED</option>
                            <option value="DELIVERED">DELIVERED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </Form.Control>
                        </td>
                        <td>{new Date(order.updated_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p>No orders for your products yet.</p>
              )}
              <div className="small text-muted">Note: For multi-seller cart orders, status updates may be blocked for safety.</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* My Products Section */}
      <Row className="mt-4">
        <Col>
          <Card className="fd-panel">
            <Card.Header className="bg-white">
              <h4 className="mb-0">
                <span className="text-success d-inline-flex align-items-center gap-2">
                  <FaBox /> My Products
                </span>
              </h4>
            </Card.Header>
            <Card.Body>
              <Row className="g-2 mb-3">
                <Col md={5}>
                  <InputGroup>
                    <InputGroup.Text><FaSearch /></InputGroup.Text>
                    <Form.Control
                      placeholder="Search products (name, category, crop)…"
                      value={productQuery}
                      onChange={(e) => setProductQuery(e.target.value)}
                    />
                  </InputGroup>
                </Col>
                <Col md={3}>
                  <Form.Control as="select" value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
                    <option value="ALL">All stock</option>
                    <option value="IN">In stock</option>
                    <option value="OUT">Out of stock</option>
                    <option value="LOW">Low stock (≤5)</option>
                  </Form.Control>
                </Col>
                <Col md={2}>
                  <Form.Control as="select" value={sortKey} onChange={(e) => setSortKey(e.target.value)}>
                    <option value="NEWEST">Newest</option>
                    <option value="NAME">Name</option>
                    <option value="PRICE">Price</option>
                    <option value="QTY">Quantity</option>
                  </Form.Control>
                </Col>
                <Col md={2} className="d-flex gap-2">
                  <Button
                    variant="outline-secondary"
                    className="w-100"
                    onClick={() => setSortDir(d => d === 'ASC' ? 'DESC' : 'ASC')}
                  >
                    {sortDir === 'ASC' ? <FaArrowUp /> : <FaArrowDown />}
                  </Button>
                </Col>
              </Row>

              {/* Bulk actions */}
              <Card className="mb-3 border-0 shadow-sm">
                <Card.Body className="py-2">
                  <Row className="align-items-center g-2">
                    <Col md={3}>
                      <span className={`badge ${selectedIds.length ? 'fd-badge-soft' : 'bg-secondary'}`}>
                        Selected: {selectedIds.length}
                      </span>
                    </Col>
                    <Col md={3}>
                      <Form.Control
                        type="number"
                        placeholder="Bulk price (₹)"
                        value={bulkPrice}
                        onChange={(e) => setBulkPrice(e.target.value)}
                        disabled={bulkLoading}
                      />
                    </Col>
                    <Col md={3}>
                      <Form.Control
                        type="number"
                        placeholder="Bulk quantity"
                        value={bulkQty}
                        onChange={(e) => setBulkQty(e.target.value)}
                        disabled={bulkLoading}
                      />
                    </Col>
                    <Col md={3} className="d-flex gap-2">
                      <Button variant="success" className="w-100" onClick={doBulkUpdate} disabled={!selectedIds.length || bulkLoading}>
                        <FaSave className="me-1" /> Update
                      </Button>
                      <Button variant="outline-danger" className="w-100" onClick={doBulkDelete} disabled={!selectedIds.length || bulkLoading}>
                        <FaTrash className="me-1" /> Delete
                      </Button>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {loadingProducts ? (
                <p>Loading products...</p>
              ) : products && products.length > 0 ? (
                <Table responsive bordered hover className="fd-table">
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}>
                        <Form.Check
                          checked={pagedProducts.length > 0 && pagedProducts.every(p => selectedIds.includes(p.id))}
                          onChange={(e) => toggleSelectAllOnPage(e.target.checked)}
                        />
                      </th>
                      <th>Product Name</th>
                      <th style={{ width: 140 }}>Price (₹)</th>
                      <th style={{ width: 140 }}>Quantity</th>
                      <th>Stock Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedProducts.map(product => (
                      <tr key={product.id}>
                        <td>
                          <Form.Check
                            checked={selectedIds.includes(product.id)}
                            onChange={(e) => toggleSelectOne(product.id, e.target.checked)}
                          />
                        </td>
                        <td>
                          <div className="fd-product-pill">
                            <div className="fd-thumb">
                              {product.image ? <img src={product.image} alt={product.name} /> : null}
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div className="fw-bold text-truncate">{product.name}</div>
                              <div className="small fd-muted">
                                {product.category || 'Agricultural'}{product.crop_type ? ` • ${product.crop_type}` : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <Form.Control
                            size="sm"
                            type="number"
                            value={(inlineEdits[product.id]?.price ?? product.price) ?? ''}
                            onChange={(e) => setInlineEdits(prev => ({
                              ...prev,
                              [product.id]: { ...(prev[product.id] || {}), price: e.target.value }
                            }))}
                          />
                        </td>
                        <td>
                          <Form.Control
                            size="sm"
                            type="number"
                            value={(inlineEdits[product.id]?.qty ?? product.available_quantity) ?? 0}
                            onChange={(e) => setInlineEdits(prev => ({
                              ...prev,
                              [product.id]: { ...(prev[product.id] || {}), qty: e.target.value }
                            }))}
                          />
                          {(product.available_quantity ?? 0) <= 5 && (
                            <div className="small text-danger mt-1">Low stock</div>
                          )}
                        </td>
                        <td>
                          <Badge bg={product.stock ? 'success' : 'danger'}>
                            {product.stock ? 'In Stock' : 'Out of Stock'}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <Link to={`/product/${product.id}/`}>
                              <Button variant="info" size="sm">View</Button>
                            </Link>
                            {userInfo && (userInfo.admin || userInfo.id === product.seller_id) && (
                              <>
                                <Link to={`/product-update/${product.id}/`}>
                                  <Button variant="warning" size="sm">Edit</Button>
                                </Link>
                                <Button
                                  variant="primary"
                                  size="sm"
                                  disabled={bulkLoading}
                                  onClick={() => saveInline(product)}
                                >
                                  Save
                                </Button>
                                <Button 
                                  variant="success" 
                                  size="sm"
                                  onClick={() => handleStockUpdate(product)}
                                >
                                  <FaWarehouse className="mr-1" />
                                  Stock
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p>
                  {isPlatformAdmin
                    ? 'No products in the catalog yet. Farmer accounts add new listings from their dashboard.'
                    : (
                      <>
                        You haven&apos;t uploaded any products yet. <Link to="/new-product/">Click here</Link> to add your first product!
                      </>
                    )}
                </p>
              )}

              {/* Pagination */}
              {filteredProducts.length > pageSize && (
                <div className="d-flex justify-content-between align-items-center mt-2">
                  <div className="small text-muted">
                    Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filteredProducts.length)} of {filteredProducts.length}
                  </div>
                  <div className="d-flex gap-2">
                    <Button variant="outline-secondary" size="sm" disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</Button>
                    <Button variant="outline-secondary" size="sm" disabled={page * pageSize >= filteredProducts.length} onClick={() => setPage(p => p + 1)}>Next</Button>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Stock Update Modal */}
      <Modal show={showStockModal} onHide={() => setShowStockModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            <FaWarehouse className="mr-2" />
            Update Product Stock
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedProduct && (
            <div>
              <h6>Product: {selectedProduct.name}</h6>
              <p className="text-muted">Current Stock: {selectedProduct.available_quantity || 0} {selectedProduct.weight_unit || 'units'}</p>
              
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
    </Container>
  )
}