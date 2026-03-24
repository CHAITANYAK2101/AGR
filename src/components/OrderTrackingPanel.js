import React from 'react'
import { Badge } from 'react-bootstrap'
import { FaTruck, FaHistory, FaCreditCard, FaShippingFast } from 'react-icons/fa'

function fmtWhen(dt) {
    if (!dt) return '—'
    try {
        const d = typeof dt === 'string' ? new Date(dt) : new Date(dt)
        if (isNaN(d.getTime())) return String(dt)
        return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    } catch {
        return String(dt)
    }
}

/**
 * Realistic split: payment vs fulfilment + activity timeline + courier info.
 * Does not change parent behaviour — display only.
 */
function OrderTrackingPanel({ order }) {
    const history = (order.status_history || []).slice().sort((a, b) => {
        const ta = a.changed_at ? new Date(a.changed_at).getTime() : 0
        const tb = b.changed_at ? new Date(b.changed_at).getTime() : 0
        return ta - tb
    })

    const payLabel = order.paid_status ? 'Paid' : 'Payment pending (e.g. COD)'
    const payVariant = order.paid_status ? 'success' : 'warning'

    return (
        <div className="oh-tracking-panel mt-3">
            <RowSplit
                icon={<FaCreditCard className="text-success" />}
                title="Payment"
                badge={<Badge variant={payVariant}>{payLabel}</Badge>}
                sub={order.paid_status ? `Recorded ${fmtWhen(order.paid_at)}` : 'Pay on delivery or complete online payment'}
            />
            <RowSplit
                icon={<FaShippingFast className="text-primary" />}
                title="Fulfilment"
                badge={<Badge variant="info">{order.status || '—'}</Badge>}
                sub={
                    order.shipped_at
                        ? `Shipped ${fmtWhen(order.shipped_at)}`
                        : 'Packing & delivery updates appear here'
                }
            />

            {(order.carrier || order.shipping_awb) && (
                <div className="oh-logistics-strip mt-3 p-3 rounded-3 border bg-light">
                    <div className="d-flex align-items-center gap-2 mb-2 fw-bold text-dark">
                        <FaTruck className="text-success" /> Shipment details
                    </div>
                    <div className="small text-muted">
                        {order.carrier && (
                            <div>
                                <strong>Carrier / mode:</strong> {order.carrier}
                            </div>
                        )}
                        {order.shipping_awb && (
                            <div>
                                <strong>Tracking / AWB:</strong> {order.shipping_awb}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {history.length > 0 && (
                <div className="oh-timeline mt-3">
                    <div className="oh-section-label mb-2 d-flex align-items-center gap-2">
                        <FaHistory /> Activity timeline
                    </div>
                    <ul className="oh-timeline-list list-unstyled mb-0">
                        {history.map((h, idx) => (
                            <li key={`${h.status}-${idx}-${h.changed_at}`} className="oh-timeline-item">
                                <span className="oh-timeline-dot" />
                                <div>
                                    <span className="fw-bold text-dark">{h.status}</span>
                                    <span className="text-muted small ms-2">{fmtWhen(h.changed_at)}</span>
                                    {h.note ? <div className="small text-muted mt-1">{h.note}</div> : null}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}

function RowSplit({ icon, title, badge, sub }) {
    return (
        <div className="oh-split-row d-flex flex-wrap align-items-start gap-3 py-2 border-bottom">
            <div className="d-flex align-items-center gap-2 text-muted small text-uppercase fw-bold" style={{ minWidth: 120 }}>
                {icon} {title}
            </div>
            <div className="flex-grow-1">
                <div className="mb-1">{badge}</div>
                <div className="small text-muted">{sub}</div>
            </div>
        </div>
    )
}

export default OrderTrackingPanel
