import React, { useMemo } from 'react'
import { Badge } from 'react-bootstrap'
import '../styles/orderProgress.css'

const STEPS = [
  { key: 'PLACED', label: 'Order Placed' },
  { key: 'APPROVAL_PENDING', label: 'Approval Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'PACKED', label: 'Packed' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
]

const normalize = (status) => {
  if (!status) return 'APPROVAL_PENDING'
  if (status === 'PENDING') return 'APPROVAL_PENDING'
  if (status === 'PROCESSING') return 'APPROVED'
  return status
}

function OrderProgressBar({ status, compact = false }) {
  const st = normalize(status)

  const { activeIndex, isRejected, isCancelled } = useMemo(() => {
    if (st === 'REJECTED') return { activeIndex: 1, isRejected: true, isCancelled: false }
    if (st === 'CANCELLED' || st === 'FAILED') return { activeIndex: 1, isRejected: false, isCancelled: true }
    const idx = STEPS.findIndex(s => s.key === st)
    return { activeIndex: idx === -1 ? 1 : idx, isRejected: false, isCancelled: false }
  }, [st])

  if (isRejected) {
    return <Badge bg="danger">REJECTED</Badge>
  }
  if (isCancelled) {
    return <Badge bg="secondary">{st}</Badge>
  }

  return (
    <div className={`op-wrap ${compact ? 'op-compact' : ''}`}>
      {STEPS.map((step, idx) => {
        const done = idx < activeIndex
        const active = idx === activeIndex
        return (
          <div key={step.key} className={`op-step ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
            <div className="op-dot" />
            {!compact && <div className="op-label">{step.label}</div>}
            {idx < STEPS.length - 1 && <div className="op-line" />}
          </div>
        )
      })}
    </div>
  )
}

export default OrderProgressBar

