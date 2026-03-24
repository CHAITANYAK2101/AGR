import React, { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { checkTokenValidation, getAllOrders, logout, getFarmerOrders } from '../actions/userActions'
import { useHistory } from 'react-router-dom'
import {
    Row,
    Col,
    Spinner,
    Container,
    Form,
    Button,
    Badge,
    Alert,
    Modal,
    Card,
    InputGroup,
} from 'react-bootstrap'
import { dateCheck } from '../components/GetDate'
import { changeDeliveryStatus } from '../actions/productActions'
import { CHANGE_DELIVERY_STATUS_RESET } from '../constants'
import SearchBarForOrdersPage from '../components/SearchBarForOrdersPage'
import Message from '../components/Message'
import OrderProgressBar from '../components/OrderProgressBar'
import OrderTrackingPanel from '../components/OrderTrackingPanel'
import axios from 'axios'
import {
    FaShoppingBag,
    FaStore,
    FaSearch,
    FaLeaf,
    FaMapMarkerAlt,
    FaCheckCircle,
    FaTimesCircle,
    FaBoxOpen,
    FaClipboardList,
} from 'react-icons/fa'
import '../styles/ordersList.css'

/**
 * Purchases: backend returns OrderModel where user=request.user.
 * We also filter client-side so farmer "My Purchases" never mixes with seller pipeline.
 * Seller: /api/farmer-orders/ — orders containing this farmer's products only.
 */
function OrdersListPage() {
    const history = useHistory()
    const dispatch = useDispatch()
    const placeholderValue = 'Search orders by customer, item, or address'

    const todays_date = dateCheck(new Date().toISOString().slice(0, 10))
    const [currentDateInfo] = useState(todays_date)
    const [idOfchangeDeliveryStatus, setIdOfchangeDeliveryStatus] = useState(0)
    const [cloneSearchTerm, setCloneSearchTerm] = useState('')
    const [nextStatus, setNextStatus] = useState('')
    const [note, setNote] = useState('')
    const [farmerUpdating, setFarmerUpdating] = useState(false)
    const [farmerError, setFarmerError] = useState('')
    const [showReject, setShowReject] = useState(false)
    const [rejectOrderId, setRejectOrderId] = useState(null)
    const [rejectReason, setRejectReason] = useState('')
    const [shipModal, setShipModal] = useState({
        open: false,
        orderId: null,
        status: '',
        carrier: '',
        awb: '',
    })

    const userLoginReducer = useSelector((state) => state.userLoginReducer)
    const { userInfo } = userLoginReducer

    const getAllOrdersReducer = useSelector((state) => state.getAllOrdersReducer)
    const { orders, loading: loadingOrders } = getAllOrdersReducer

    const getFarmerOrdersReducer = useSelector((state) => state.getFarmerOrdersReducer)
    const { orders: farmerOrders, loading: loadingFarmerOrders } = getFarmerOrdersReducer

    const changeDeliveryStatusReducer = useSelector((state) => state.changeDeliveryStatusReducer)
    const { success: deliveryStatusChangeSuccess, loading: deliveryStatusChangeSpinner } =
        changeDeliveryStatusReducer

    const checkTokenValidationReducer = useSelector((state) => state.checkTokenValidationReducer)
    const { error: tokenError } = checkTokenValidationReducer

    const canSellerHub = userInfo && (userInfo.role === 'FARMER' || userInfo.role === 'ADMIN')
    const [orderView, setOrderView] = useState('BUYER')

    const isSellerView = canSellerHub && orderView === 'SELLER'

    /** Strict "my purchases": only orders I placed (buyer). Admins see API list as-is. */
    const myPurchaseOrders = useMemo(() => {
        const raw = orders || []
        if (!userInfo) return []
        if (userInfo.admin) return raw
        const uid = Number(userInfo.id)
        return raw.filter((o) => o.user != null && Number(o.user) === uid)
    }, [orders, userInfo])

    const sellerOrdersList = useMemo(() => farmerOrders || [], [farmerOrders])

    const displayOrders = isSellerView ? sellerOrdersList : myPurchaseOrders
    const loadingDisplayOrders = isSellerView ? loadingFarmerOrders : loadingOrders

    const authConfig = useMemo(
        () => ({
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${userInfo?.token}`,
            },
        }),
        [userInfo]
    )

    useEffect(() => {
        if (!userInfo) {
            history.push('/login')
        } else {
            dispatch(checkTokenValidation())
            dispatch(getAllOrders())
            if (canSellerHub && orderView === 'SELLER') {
                dispatch(getFarmerOrders())
            }
        }
    }, [userInfo, dispatch, history, canSellerHub, orderView])

    if (userInfo && tokenError === 'Request failed with status code 401') {
        alert('Session expired, please login again.')
        dispatch(logout())
        history.push('/login')
        window.location.reload()
    }

    const changeDeliveryStatusHandler = (id, status, statusText) => {
        setIdOfchangeDeliveryStatus(id)
        const productData = {
            is_delivered: status,
            delivered_at: status ? currentDateInfo : 'Not Delivered',
            status: statusText || undefined,
            note: note || undefined,
        }
        dispatch(changeDeliveryStatus(id, productData))
    }

    if (deliveryStatusChangeSuccess) {
        alert('Delivery status changed successfully')
        dispatch({ type: CHANGE_DELIVERY_STATUS_RESET })
        dispatch(getAllOrders())
    }

    const farmerUpdateStatus = async (orderId, status, extra = {}) => {
        setFarmerError('')
        setFarmerUpdating(true)
        try {
            await axios.put(`/api/farmer-order-status/${orderId}/`, { status, ...extra }, authConfig)
            dispatch(getFarmerOrders())
        } catch (e) {
            setFarmerError(e?.response?.data?.detail || e.message || 'Failed to update order status')
        } finally {
            setFarmerUpdating(false)
        }
    }

    const handleSearchTerm = (term) => {
        setCloneSearchTerm(term)
    }

    const statusOptionsFarmer = [
        { value: 'PACKED', label: 'Packed' },
        { value: 'SHIPPED', label: 'Shipped' },
        { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
        { value: 'DELIVERED', label: 'Delivered' },
    ]

    const filteredOrders = useMemo(() => {
        const q = (cloneSearchTerm || '').toLowerCase()
        const list = displayOrders || []
        if (!q) return list
        return list.filter(
            (item) =>
                String(item.name || '')
                    .toLowerCase()
                    .includes(q) ||
                String(item.ordered_item || '')
                    .toLowerCase()
                    .includes(q) ||
                String(item.address || '')
                    .toLowerCase()
                    .includes(q) ||
                String(item.id || '').includes(q)
        )
    }, [displayOrders, cloneSearchTerm])

    const kpis = useMemo(() => {
        const list = filteredOrders
        const total = list.length
        const pendingApproval = list.filter((o) =>
            ['APPROVAL_PENDING', 'PENDING', 'PLACED'].includes(o.status)
        ).length
        const inTransit = list.filter((o) =>
            ['PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'APPROVED'].includes(o.status)
        ).length
        const done = list.filter((o) => o.status === 'DELIVERED').length
        return { total, pendingApproval, inTransit, done }
    }, [filteredOrders])

    const badgeVariant = (st) => {
        if (st === 'DELIVERED') return 'success'
        if (st === 'REJECTED') return 'danger'
        if (st === 'SHIPPED' || st === 'OUT_FOR_DELIVERY') return 'info'
        if (st === 'APPROVAL_PENDING' || st === 'PENDING' || st === 'PLACED') return 'warning'
        return 'secondary'
    }

    const pageTitle = !canSellerHub
        ? 'My orders'
        : isSellerView
          ? userInfo?.role === 'ADMIN'
            ? 'Platform orders (seller view)'
            : 'Incoming orders'
          : userInfo?.role === 'ADMIN'
            ? 'All orders (platform)'
            : 'My purchases'

    const pageSubtitle = !canSellerHub
        ? 'Track every order you’ve placed — from payment to delivery.'
        : isSellerView
          ? userInfo?.role === 'ADMIN'
            ? 'Every order on the marketplace — act on behalf of any seller where permitted.'
            : 'Orders that include your farm products. Accept, pack, and ship with confidence.'
          : userInfo?.role === 'ADMIN'
            ? 'Full visibility across customers and checkout activity.'
            : 'Items you bought as a customer — separate from orders you fulfill as a seller.'

    return (
        <div className={`orders-hub ${isSellerView ? 'seller-mode' : ''}`}>
            <Container fluid="lg">
                <Card className="oh-hero border-0 mb-4">
                    <div className="oh-hero-inner">
                        <Row className="align-items-start g-3">
                            <Col md={8}>
                                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                                    <span className="oh-chip oh-chip-strong">
                                        <FaLeaf /> AgroCart
                                    </span>
                                    <span className="oh-chip">
                                        {isSellerView ? (
                                            <>
                                                <FaStore /> Seller workspace
                                            </>
                                        ) : (
                                            <>
                                                <FaShoppingBag /> Buyer view
                                            </>
                                        )}
                                    </span>
                                </div>
                                <h1 className="oh-title">{pageTitle}</h1>
                                <p className="oh-sub mb-0">{pageSubtitle}</p>

                                {canSellerHub && (
                                    <div className="oh-toggle-wrap">
                                        <button
                                            type="button"
                                            className={`oh-toggle ${orderView === 'BUYER' ? 'active' : ''}`}
                                            onClick={() => setOrderView('BUYER')}
                                        >
                                            <FaShoppingBag className="me-2" />
                                            {userInfo?.role === 'ADMIN' ? 'All customer orders' : 'My purchases'}
                                        </button>
                                        <button
                                            type="button"
                                            className={`oh-toggle ${orderView === 'SELLER' ? 'active' : ''}`}
                                            onClick={() => setOrderView('SELLER')}
                                        >
                                            <FaStore className="me-2" />
                                            {userInfo?.role === 'ADMIN' ? 'Seller pipeline (all)' : 'Orders for my products'}
                                        </button>
                                    </div>
                                )}
                            </Col>
                            <Col md={4} className="text-md-end">
                                {!userInfo?.admin && (
                                    <InputGroup className="oh-search">
                                        <InputGroup.Text className="bg-white border-0 text-muted">
                                            <FaSearch />
                                        </InputGroup.Text>
                                        <Form.Control
                                            placeholder="Search this list…"
                                            value={cloneSearchTerm}
                                            onChange={(e) => setCloneSearchTerm(e.target.value)}
                                            className="shadow-none"
                                        />
                                    </InputGroup>
                                )}
                            </Col>
                        </Row>

                        <Row className="oh-kpi-row g-2 g-md-3">
                            <Col xs={6} md={3}>
                                <div className="oh-kpi">
                                    <div className="oh-kpi-label">Showing</div>
                                    <div className="oh-kpi-value">{kpis.total}</div>
                                </div>
                            </Col>
                            {isSellerView && (
                                <Col xs={6} md={3}>
                                    <div className="oh-kpi">
                                        <div className="oh-kpi-label">Awaiting action</div>
                                        <div className="oh-kpi-value text-warning">{kpis.pendingApproval}</div>
                                    </div>
                                </Col>
                            )}
                            <Col xs={6} md={isSellerView ? 3 : 4}>
                                <div className="oh-kpi">
                                    <div className="oh-kpi-label">In progress</div>
                                    <div className="oh-kpi-value text-primary">{kpis.inTransit}</div>
                                </div>
                            </Col>
                            <Col xs={6} md={isSellerView ? 3 : 4}>
                                <div className="oh-kpi">
                                    <div className="oh-kpi-label">Delivered</div>
                                    <div className="oh-kpi-value text-success">{kpis.done}</div>
                                </div>
                            </Col>
                        </Row>
                    </div>
                </Card>

                {farmerError && <Alert variant="danger" className="rounded-3 shadow-sm">{farmerError}</Alert>}

                {userInfo?.admin && (
                    <div className="oh-admin-panel">
                        <div className="fw-bold text-dark mb-2">
                            <FaClipboardList className="me-2 text-warning" />
                            Admin: search all orders
                        </div>
                        <SearchBarForOrdersPage handleSearchTerm={handleSearchTerm} placeholderValue={placeholderValue} />
                    </div>
                )}

                {loadingDisplayOrders && (
                    <div className="d-flex align-items-center justify-content-center gap-3 py-5">
                        <Spinner animation="border" style={{ color: 'var(--oh-green-mid)' }} />
                        <span className="text-muted fw-semibold">Loading orders…</span>
                    </div>
                )}

                {!loadingDisplayOrders && filteredOrders.length === 0 && (
                    <div className="oh-empty">
                        <div className="oh-empty-icon">
                            {isSellerView ? <FaBoxOpen /> : <FaShoppingBag />}
                        </div>
                        <h4 className="fw-bold mb-2">
                            {isSellerView ? 'No incoming orders yet' : 'No purchases yet'}
                        </h4>
                        <p className="text-muted mb-0 mx-auto" style={{ maxWidth: 420 }}>
                            {isSellerView
                                ? 'When customers order your products, they’ll appear here for approval and fulfillment.'
                                : 'Browse the marketplace and place an order — it will show up here with full tracking.'}
                        </p>
                    </div>
                )}

                {!loadingDisplayOrders &&
                    filteredOrders.map((order) => (
                        <Card key={order.id} className="oh-order-card mb-4 border-0">
                            <div className="oh-order-head">
                                <Row className="align-items-center g-2">
                                    <Col xs={12} sm={6} md={4}>
                                        <div className="oh-order-id">ORDER #{order.id}</div>
                                        <div className="fw-bold fs-6 mt-1">
                                            {isSellerView ? order.name : 'Deliver to'}
                                        </div>
                                        {!isSellerView && (
                                            <div className="small text-muted">{order.name}</div>
                                        )}
                                    </Col>
                                    <Col xs={6} sm={3} md={3} className="text-sm-start text-md-center">
                                        <div className="oh-section-label mb-0">Payment</div>
                                        <div className="d-flex align-items-center gap-1 justify-content-sm-start justify-content-md-center">
                                            {order.paid_status ? (
                                                <FaCheckCircle className="text-success" />
                                            ) : (
                                                <FaTimesCircle className="text-danger" />
                                            )}
                                            <span className="small fw-semibold">
                                                {order.paid_status ? 'Paid' : 'Unpaid / COD'}
                                            </span>
                                        </div>
                                        <div className="small text-muted">{dateCheck(order.paid_at)}</div>
                                    </Col>
                                    <Col xs={6} sm={3} md={3} className="text-sm-end text-md-center">
                                        <div className="oh-section-label mb-0">Total</div>
                                        <div className="oh-price">₹{order.total_price}</div>
                                    </Col>
                                    <Col xs={12} md={2} className="text-md-end">
                                        <Badge pill variant={badgeVariant(order.status)} className="px-3 py-2">
                                            {order.status}
                                        </Badge>
                                        {order.rejection_reason && (
                                            <div className="small text-danger mt-2 fw-semibold">
                                                {order.rejection_reason}
                                            </div>
                                        )}
                                    </Col>
                                </Row>
                            </div>
                            <div className="oh-order-body">
                                <Row className="g-3">
                                    <Col md={isSellerView ? 7 : 12}>
                                        <div className="oh-section-label">
                                            <FaMapMarkerAlt className="me-1" />
                                            Delivery address
                                        </div>
                                        <div className="oh-address">{order.address || '—'}</div>
                                        {order.card_number && (
                                            <div className="small text-muted mt-2">
                                                Method: <span className="fw-semibold">{order.card_number}</span>
                                            </div>
                                        )}
                                    </Col>
                                    {isSellerView && (
                                        <Col md={5}>
                                            <div className="oh-section-label">Customer</div>
                                            <div className="fw-bold">{order.name}</div>
                                            <div className="small text-muted">Placed as buyer on this order</div>
                                        </Col>
                                    )}
                                </Row>

                                {(order.items && order.items.length > 0) || order.ordered_item ? (
                                    <div className="mt-3">
                                        <div className="oh-section-label mb-2">Line items</div>
                                        <div className="d-flex flex-wrap">
                                            {order.items && order.items.length > 0 ? (
                                                order.items.map((it, i) => (
                                                    <span key={i} className="oh-items-pill">
                                                        {it.name} × {it.quantity}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="oh-items-pill">{order.ordered_item}</span>
                                            )}
                                        </div>
                                    </div>
                                ) : null}

                                <div className="oh-progress-wrap">
                                    <div className="oh-section-label mb-2">Shipment progress</div>
                                    <OrderProgressBar status={order.status} />
                                </div>

                                <OrderTrackingPanel order={order} />

                                {userInfo?.admin && (
                                    <div className="oh-actions-row align-items-center">
                                        <Form.Control
                                            as="select"
                                            size="sm"
                                            style={{ maxWidth: 200 }}
                                            value={nextStatus}
                                            onChange={(e) => setNextStatus(e.target.value)}
                                        >
                                            <option value="">Set status…</option>
                                            <option value="APPROVAL_PENDING">Approval pending</option>
                                            <option value="APPROVED">Approved</option>
                                            <option value="REJECTED">Rejected</option>
                                            <option value="PACKED">Packed</option>
                                            <option value="SHIPPED">Shipped</option>
                                            <option value="OUT_FOR_DELIVERY">Out for delivery</option>
                                            <option value="DELIVERED">Delivered</option>
                                            <option value="CANCELLED">Cancelled</option>
                                            <option value="FAILED">Failed</option>
                                        </Form.Control>
                                        <Form.Control
                                            size="sm"
                                            placeholder="Note"
                                            style={{ maxWidth: 200 }}
                                            value={note}
                                            onChange={(e) => setNote(e.target.value)}
                                        />
                                        <Button
                                            variant="outline-success"
                                            size="sm"
                                            className="fw-bold rounded-3"
                                            onClick={() =>
                                                changeDeliveryStatusHandler(
                                                    order.id,
                                                    nextStatus === 'DELIVERED',
                                                    nextStatus
                                                )
                                            }
                                        >
                                            {deliveryStatusChangeSpinner && idOfchangeDeliveryStatus === order.id ? (
                                                <Spinner animation="border" size="sm" />
                                            ) : (
                                                'Apply'
                                            )}
                                        </Button>
                                    </div>
                                )}

                                {isSellerView && (
                                    <div className="oh-actions-row">
                                        {['APPROVAL_PENDING', 'PENDING', 'PLACED'].includes(order.status) ? (
                                            <>
                                                <Button
                                                    className="oh-btn-accept"
                                                    variant="success"
                                                    disabled={farmerUpdating}
                                                    onClick={() => farmerUpdateStatus(order.id, 'APPROVED')}
                                                >
                                                    Accept order
                                                </Button>
                                                <Button
                                                    className="oh-btn-reject"
                                                    variant="outline-danger"
                                                    disabled={farmerUpdating}
                                                    onClick={() => {
                                                        setRejectOrderId(order.id)
                                                        setRejectReason('')
                                                        setShowReject(true)
                                                    }}
                                                >
                                                    Reject
                                                </Button>
                                            </>
                                        ) : (
                                            <Form.Control
                                                as="select"
                                                size="sm"
                                                style={{ maxWidth: 220 }}
                                                value=""
                                                disabled={
                                                    farmerUpdating ||
                                                    !['APPROVED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY'].includes(
                                                        order.status
                                                    )
                                                }
                                                onChange={(e) => {
                                                    const v = e.target.value
                                                    if (!v) return
                                                    if (['SHIPPED', 'OUT_FOR_DELIVERY'].includes(v)) {
                                                        setShipModal({
                                                            open: true,
                                                            orderId: order.id,
                                                            status: v,
                                                            carrier: order.carrier || '',
                                                            awb: order.shipping_awb || '',
                                                        })
                                                    } else {
                                                        farmerUpdateStatus(order.id, v)
                                                    }
                                                    e.target.value = ''
                                                }}
                                                className="rounded-3 fw-semibold"
                                            >
                                                <option value="">Update fulfillment…</option>
                                                {statusOptionsFarmer.map((o) => (
                                                    <option key={o.value} value={o.value}>
                                                        {o.label}
                                                    </option>
                                                ))}
                                            </Form.Control>
                                        )}
                                    </div>
                                )}

                                {order.delivered_at && order.delivered_at !== 'Not Delivered' && (
                                    <div className="small text-muted mt-3">
                                        <strong>Delivered on:</strong> {order.delivered_at}
                                    </div>
                                )}
                            </div>
                        </Card>
                    ))}

                {!loadingDisplayOrders && !userInfo?.admin && displayOrders.length > 0 && filteredOrders.length === 0 && (
                    <Message variant="info">No orders match your search.</Message>
                )}
            </Container>

            <Modal
                show={shipModal.open}
                onHide={() => setShipModal((s) => ({ ...s, open: false }))}
                centered
                className="oh-modal"
                contentClassName="border-0"
            >
                <Modal.Header closeButton>
                    <Modal.Title className="fw-bold">
                        {shipModal.status === 'SHIPPED' ? 'Mark as shipped' : 'Out for delivery'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p className="text-muted small">
                        Optional: add carrier and tracking so buyers see realistic shipment info (like marketplace apps).
                    </p>
                    <Form.Group className="mb-2">
                        <Form.Label className="small fw-bold">Carrier / mode</Form.Label>
                        <Form.Control
                            value={shipModal.carrier}
                            onChange={(e) => setShipModal((s) => ({ ...s, carrier: e.target.value }))}
                            placeholder="Carrier name (as saved for this shipment)"
                            className="rounded-3"
                        />
                    </Form.Group>
                    <Form.Group>
                        <Form.Label className="small fw-bold">Tracking / AWB</Form.Label>
                        <Form.Control
                            value={shipModal.awb}
                            onChange={(e) => setShipModal((s) => ({ ...s, awb: e.target.value }))}
                            placeholder="Tracking number (optional)"
                            className="rounded-3"
                        />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer className="border-0 pt-0">
                    <Button
                        variant="light"
                        className="rounded-3"
                        onClick={() => setShipModal((s) => ({ ...s, open: false }))}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="success"
                        className="rounded-3 fw-bold px-4"
                        disabled={farmerUpdating}
                        onClick={async () => {
                            await farmerUpdateStatus(shipModal.orderId, shipModal.status, {
                                carrier: shipModal.carrier.trim(),
                                shipping_awb: shipModal.awb.trim(),
                            })
                            setShipModal((s) => ({ ...s, open: false }))
                        }}
                    >
                        Save & update status
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal show={showReject} onHide={() => setShowReject(false)} centered className="oh-modal" contentClassName="border-0">
                <Modal.Header closeButton>
                    <Modal.Title className="fw-bold">Reject this order</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p className="text-muted small mb-3">
                        The buyer will see this reason. Stock is not automatically returned — adjust inventory if needed.
                    </p>
                    <Form.Group>
                        <Form.Label className="fw-semibold">Reason (required)</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="e.g. Insufficient harvest this week / Cannot ship to this PIN"
                            className="rounded-3"
                        />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer className="border-0 pt-0">
                    <Button variant="light" className="rounded-3 fw-semibold" onClick={() => setShowReject(false)}>
                        Cancel
                    </Button>
                    <Button
                        variant="danger"
                        className="rounded-3 fw-bold px-4"
                        disabled={farmerUpdating || !rejectReason.trim()}
                        onClick={async () => {
                            await farmerUpdateStatus(rejectOrderId, 'REJECTED', {
                                reason: rejectReason.trim(),
                            })
                            setShowReject(false)
                        }}
                    >
                        Confirm reject
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    )
}

export default OrdersListPage
