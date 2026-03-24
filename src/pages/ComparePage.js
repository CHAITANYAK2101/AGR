import React, { useMemo, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Table, Button, Badge, Card, Alert, Container, Form } from 'react-bootstrap'
import { removeFromCompare, clearCompare, addToCart } from '../actions/productActions'
import { Link } from 'react-router-dom'
import { FaExchangeAlt, FaTrash, FaEye, FaCartPlus, FaTimes, FaLightbulb } from 'react-icons/fa'
import '../styles/compare.css'

export default function ComparePage() {
  const dispatch = useDispatch()
  const { items = [] } = useSelector(state => state.compareReducer || {})
  const { userInfo } = useSelector(state => state.userLoginReducer || {})
  const [onlyDifferences, setOnlyDifferences] = useState(false)

  const onRemove = (id) => dispatch(removeFromCompare(id))
  const onClear = () => dispatch(clearCompare())
  const onAddToCart = (p) => dispatch(addToCart(p, 1))

  const pad = [...items]
  while (pad.length < 3) pad.push(null)

  const compareItems = pad.filter(Boolean)

  const get = (p, path) => {
    if (!p) return undefined
    return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), p)
  }

  const normalizeValue = (value) => {
    if (value === undefined || value === null || value === '') return '—'
    if (typeof value === 'boolean') return value ? 'Yes' : 'No'
    return value
  }

  const isDifferent = (path) => {
    const values = compareItems.map(p => normalizeValue(get(p, path)))
    return new Set(values.map(v => (typeof v === 'string' ? v.toLowerCase() : String(v)))).size > 1
  }

  const bestBy = (path, mode) => {
    const pairs = compareItems
      .map(p => ({ id: p.id, raw: get(p, path) }))
      .filter(x => x.raw !== undefined && x.raw !== null && x.raw !== '')
      .map(x => ({ ...x, num: Number(x.raw) }))
      .filter(x => !Number.isNaN(x.num))
    if (pairs.length < 2) return new Set()
    const target = mode === 'min'
      ? Math.min(...pairs.map(x => x.num))
      : Math.max(...pairs.map(x => x.num))
    return new Set(pairs.filter(x => x.num === target).map(x => x.id))
  }

  const bestPriceIds = useMemo(() => bestBy('price', 'min'), [items])
  const bestRatingIds = useMemo(() => bestBy('rating', 'max'), [items])

  const insights = useMemo(() => {
    if (compareItems.length < 2) return []
    const lines = []
    if (bestPriceIds.size) {
      const cheapest = compareItems.filter(p => bestPriceIds.has(p.id)).map(p => p.name).join(', ')
      lines.push(`Cheapest: ${cheapest}`)
    }
    if (bestRatingIds.size) {
      const top = compareItems.filter(p => bestRatingIds.has(p.id)).map(p => p.name).join(', ')
      lines.push(`Top rated: ${top}`)
    }
    const outOfStock = compareItems.filter(p => p.stock === false).map(p => p.name)
    if (outOfStock.length) lines.push(`Out of stock: ${outOfStock.join(', ')}`)
    return lines
  }, [items, bestPriceIds, bestRatingIds])

  const sections = useMemo(() => ([
    {
      title: 'Basic',
      rows: [
        { label: 'Price', path: 'price', format: (v) => (v === '—' ? v : `₹ ${v}`), best: (p) => bestPriceIds.has(p.id), bestLabel: 'Best' },
        { label: 'Category', path: 'category' },
        { label: 'Crop Type', path: 'crop_type' },
        { label: 'Quality', path: 'quality' },
        { label: 'Rating', path: 'rating', best: (p) => bestRatingIds.has(p.id), bestLabel: 'Top' },
        { label: 'Origin', path: 'origin' },
        { label: 'Brand', path: 'brand' },
      ]
    },
    {
      title: 'Availability',
      rows: [
        { label: 'In Stock', path: 'stock', format: (v) => (v === 'Yes' ? <Badge bg="success">In Stock</Badge> : v === 'No' ? <Badge bg="danger">Out of Stock</Badge> : '—') },
        { label: 'Available Qty', path: 'available_quantity' },
        { label: 'Weight Unit', path: 'weight_unit' },
        { label: 'Min Order Qty', path: 'min_order_qty' },
      ]
    },
    {
      title: 'Attributes',
      rows: [
        { label: 'Organic', path: 'attributes.organic' },
        { label: 'Pesticide Free', path: 'attributes.pesticide_free' },
        { label: 'Fresh', path: 'attributes.fresh' },
        { label: 'Seasonal', path: 'attributes.seasonal' },
        { label: 'Farming Method', path: 'attributes.farming_method' },
        { label: 'Packaging Type', path: 'attributes.packaging_type' },
        { label: 'Shelf Life', path: 'attributes.shelf_life' },
      ]
    },
    {
      title: 'Seller',
      rows: [
        { label: 'Farmer Name', path: 'seller_name' },
        { label: 'Farmer Email', path: 'seller_email' },
      ]
    }
  ]), [bestPriceIds, bestRatingIds])

  const renderCell = (p, row) => {
    const raw = get(p, row.path)
    const normalized = normalizeValue(raw)
    const formatted = row.format ? row.format(normalized, p) : normalized
    const diff = isDifferent(row.path)
    const isBest = row.best ? row.best(p) : false
    return (
      <div className={diff ? 'bg-warning bg-opacity-10 rounded px-2 py-1' : undefined}>
        <div className="d-flex align-items-center justify-content-between gap-2">
          <div style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {formatted}
          </div>
          {isBest && <Badge bg="success">{row.bestLabel || 'Best'}</Badge>}
        </div>
      </div>
    )
  }

  return (
    <Container className="compare-page py-3 py-md-4">
      <div className="compare-hero mb-3 mb-md-4">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
          <div>
            <div className="d-flex align-items-center gap-2">
              <div className="compare-icon">
                <FaExchangeAlt />
              </div>
              <div>
                <h3 className="mb-0">Compare</h3>
                <div className="text-muted small">Spot differences fast and pick the best option.</div>
              </div>
            </div>
          </div>

          <Card className="compare-toolbar shadow-sm">
            <Card.Body className="py-2">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                <div className="d-flex align-items-center gap-2">
                  <Badge bg={items.length ? 'success' : 'secondary'} className="px-2 py-2">
                    {items.length}/3 selected
                  </Badge>
                  <Form.Check
                    type="switch"
                    id="compare-only-diff"
                    label="Only differences"
                    checked={onlyDifferences}
                    onChange={(e) => setOnlyDifferences(e.target.checked)}
                    className="mb-0"
                  />
                </div>

                <div className="d-flex align-items-center gap-2">
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={onClear}
                    disabled={!items.length}
                    className="d-flex align-items-center gap-2"
                  >
                    <FaTrash /> Clear
                  </Button>
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>

      {!items.length && (
        <Alert variant="info" className="shadow-sm">
          Add products to compare from the product list or product details page.
        </Alert>
      )}

      {!!insights.length && (
        <Alert variant="success" className="shadow-sm">
          <div className="d-flex align-items-center gap-2 fw-bold mb-1">
            <FaLightbulb /> Quick insights
          </div>
          <ul className="mb-0">
            {insights.map(line => <li key={line}>{line}</li>)}
          </ul>
        </Alert>
      )}

      <div className="compare-table-wrap shadow-sm">
        <Table bordered responsive className="align-middle mb-0 compare-table">
          <thead className="compare-thead">
            <tr>
              <th className="compare-attr-col">Attribute</th>
              {pad.map((p, i) => (
                <th key={i} className="compare-product-col">
                  {p ? (
                    <Card className="border-0 compare-product-card">
                      <div className="d-flex align-items-start gap-3">
                        <div className="compare-thumb">
                          <img src={p.image} alt={p.name} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="compare-product-title text-truncate">{p.name}</div>
                          <div className="compare-price">
                            ₹ {p.price}{' '}
                            {bestPriceIds.has(p.id) && <Badge bg="success" className="ms-1">Best</Badge>}
                          </div>
                          <div className="d-flex flex-wrap gap-1 mt-2">
                            {p.attributes?.organic && <Badge bg="success">Organic</Badge>}
                            {p.attributes?.pesticide_free && <Badge bg="info">Pesticide Free</Badge>}
                            {p.attributes?.fresh && <Badge bg="warning" text="dark">Fresh</Badge>}
                            {p.attributes?.seasonal && <Badge bg="secondary">Seasonal</Badge>}
                            {p.stock === false && <Badge bg="danger">Out of Stock</Badge>}
                          </div>
                          <div className="d-flex flex-wrap gap-2 mt-3">
                            <Link to={`/product/${p.id}/`}>
                              <Button size="sm" variant="outline-primary" className="d-flex align-items-center gap-2">
                                <FaEye /> View
                              </Button>
                            </Link>
                            {!(userInfo && userInfo.id === p.seller_id) && (
                              <Button
                                size="sm"
                                variant="success"
                                onClick={() => onAddToCart(p)}
                                disabled={!p.stock}
                                className="d-flex align-items-center gap-2"
                              >
                                <FaCartPlus /> Add
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline-danger"
                              onClick={() => onRemove(p.id)}
                              className="d-flex align-items-center gap-2"
                            >
                              <FaTimes /> Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ) : (
                    <div className="compare-empty">
                      <div className="fw-bold">Empty slot</div>
                      <div className="small text-muted">Add another product to compare</div>
                    </div>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {sections.flatMap(section => {
              const visibleRows = onlyDifferences
                ? section.rows.filter(r => isDifferent(r.path))
                : section.rows

              if (!visibleRows.length) return []

              return ([
                <tr key={`section-${section.title}`}>
                  <td colSpan={1 + pad.length} className="compare-section">
                    <strong>{section.title}</strong>
                    {section.rows.some(r => isDifferent(r.path)) && (
                      <Badge bg="warning" text="dark" className="ms-2">Differences</Badge>
                    )}
                  </td>
                </tr>,
                ...visibleRows.map(row => (
                  <tr key={`${section.title}-${row.label}`}>
                    <td className="compare-attr">
                      <strong>{row.label}</strong>
                    </td>
                    {pad.map((p, i) => (
                      <td key={i} className="compare-cell">
                        {p ? renderCell(p, row) : '—'}
                      </td>
                    ))}
                  </tr>
                ))
              ])
            })}
          </tbody>
        </Table>
      </div>
    </Container>
  )
}
