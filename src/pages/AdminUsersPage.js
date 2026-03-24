import React, { useEffect, useMemo, useState } from 'react'
import { Link, useHistory } from 'react-router-dom'
import { useSelector } from 'react-redux'
import axios from 'axios'
import {
  Container,
  Table,
  Button,
  Form,
  Spinner,
  Alert,
  Badge,
  InputGroup,
  Card,
  Modal,
} from 'react-bootstrap'
import { FaUsers, FaShieldAlt, FaSearch, FaSave, FaArrowLeft, FaTrash } from 'react-icons/fa'

const ROLES = [
  { value: 'BUYER', label: 'Buyer' },
  { value: 'FARMER', label: 'Farmer' },
  { value: 'ADMIN', label: 'Admin' },
]

/**
 * Platform admin: list and update users (active flag + app role).
 */
export default function AdminUsersPage() {
  const history = useHistory()
  const { userInfo } = useSelector((state) => state.userLoginReducer || {})

  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [savingId, setSavingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [localEdits, setLocalEdits] = useState({}) // { [id]: { role, is_active } }

  const authConfig = useMemo(
    () =>
      userInfo?.token
        ? { headers: { Authorization: `Bearer ${userInfo.token}`, 'Content-Type': 'application/json' } }
        : null,
    [userInfo]
  )

  useEffect(() => {
    if (!userInfo) {
      history.push('/login')
      return
    }
    if (userInfo.role !== 'ADMIN') {
      history.push('/')
      return
    }
  }, [userInfo, history])

  const loadUsers = async () => {
    if (!authConfig) return
    setLoading(true)
    setError('')
    try {
      const { data } = await axios.get('/account/admin/users/', authConfig)
      setRows(data.results || [])
      setLocalEdits({})
    } catch (e) {
      setError(e?.response?.data?.detail || e.message || 'Failed to load users')
      setRows([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (authConfig && userInfo?.role === 'ADMIN') loadUsers()
  }, [authConfig, userInfo?.role])

  const filtered = useMemo(() => {
    const q = (search || '').trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) =>
        (r.username && r.username.toLowerCase().includes(q)) ||
        (r.email && r.email.toLowerCase().includes(q))
    )
  }, [rows, search])

  const getEdit = (row) => {
    const e = localEdits[row.id]
    if (e) return { role: e.role, is_active: e.is_active }
    return { role: row.role || 'BUYER', is_active: row.is_active }
  }

  const setEdit = (id, patch) => {
    setLocalEdits((prev) => {
      const row = rows.find((r) => r.id === id)
      if (!row) return prev
      const cur = prev[id] || { role: row.role || 'BUYER', is_active: row.is_active }
      return { ...prev, [id]: { ...cur, ...patch } }
    })
  }

  const dirty = (row) => {
    const e = localEdits[row.id]
    if (!e) return false
    const baseRole = row.role || 'BUYER'
    return e.role !== baseRole || e.is_active !== row.is_active
  }

  const saveRow = async (row) => {
    if (!authConfig) return
    const e = getEdit(row)
    setSavingId(row.id)
    setError('')
    try {
      await axios.patch(
        `/account/admin/users/${row.id}/`,
        { role: e.role, is_active: e.is_active },
        authConfig
      )
      await loadUsers()
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || 'Save failed')
    } finally {
      setSavingId(null)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget || !authConfig) return
    setDeletingId(deleteTarget.id)
    setError('')
    try {
      await axios.delete(`/account/admin/users/${deleteTarget.id}/`, authConfig)
      setDeleteTarget(null)
      setDeleteConfirmText('')
      await loadUsers()
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || 'Delete failed')
    } finally {
      setDeletingId(null)
    }
  }

  if (!userInfo || userInfo.role !== 'ADMIN') return null

  return (
    <Container fluid className="py-3" style={{ maxWidth: '1400px' }}>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <Link to="/admin">
            <Button variant="outline-secondary" size="sm">
              <FaArrowLeft className="me-1" /> Console
            </Button>
          </Link>
          <h1 className="h4 mb-0 d-flex align-items-center gap-2">
            <FaUsers className="text-success" /> Users
          </h1>
          <Badge variant="secondary">{rows.length} accounts</Badge>
        </div>
        <Button variant="outline-success" size="sm" onClick={loadUsers} disabled={loading}>
          Refresh
        </Button>
      </div>

      <Card className="shadow-sm border-0 mb-3">
        <Card.Body className="py-3">
          <p className="text-muted small mb-2">
            <FaShieldAlt className="me-1" />
            <strong>Block</strong> = turn off <em>Active</em> (user cannot sign in). <strong>Delete</strong> = permanently
            remove the account and related data (orders, listings, etc. per database rules). You cannot block/delete
            yourself or the last app admin. Django superusers cannot be deleted here.
          </p>
          <InputGroup size="sm" style={{ maxWidth: '360px' }}>
            <InputGroup.Prepend>
              <InputGroup.Text>
                <FaSearch />
              </InputGroup.Text>
            </InputGroup.Prepend>
            <Form.Control
              placeholder="Filter by username or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </InputGroup>
        </Card.Body>
      </Card>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="success" />
        </div>
      ) : (
        <div className="table-responsive shadow-sm rounded border bg-white">
          <Table hover size="sm" className="mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Active</th>
                <th>Django staff</th>
                <th>Orders</th>
                <th>Joined</th>
                <th>Save</th>
                <th>Delete</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => {
                const ed = getEdit(row)
                const isSelf = row.id === userInfo.id
                const isSuper = row.is_superuser
                const activeAdminCount = rows.filter((r) => r.role === 'ADMIN' && r.is_active).length
                const isLastActiveAdmin =
                  row.role === 'ADMIN' && row.is_active && activeAdminCount === 1
                const canDelete = !isSelf && !isSuper && !isLastActiveAdmin
                return (
                  <tr key={row.id}>
                    <td className="text-muted">{row.id}</td>
                    <td>
                      <strong>{row.username}</strong>
                      {isSelf && (
                        <Badge variant="info" className="ms-1">
                          you
                        </Badge>
                      )}
                    </td>
                    <td className="small">{row.email || '—'}</td>
                    <td style={{ minWidth: '130px' }}>
                      <Form.Control
                        as="select"
                        size="sm"
                        value={ed.role}
                        disabled={savingId === row.id}
                        onChange={(e) => setEdit(row.id, { role: e.target.value })}
                      >
                        {ROLES.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </Form.Control>
                    </td>
                    <td>
                      <Form.Check
                        type="switch"
                        id={`active-${row.id}`}
                        checked={ed.is_active}
                        disabled={savingId === row.id || isSelf}
                        title={isSelf ? 'Use another admin account to change your own status' : ''}
                        onChange={(e) => setEdit(row.id, { is_active: e.target.checked })}
                      />
                    </td>
                    <td>{row.is_staff ? <Badge variant="warning">staff</Badge> : '—'}</td>
                    <td>{row.order_count ?? 0}</td>
                    <td className="small text-muted text-nowrap">
                      {row.date_joined ? row.date_joined.slice(0, 10) : '—'}
                    </td>
                    <td>
                      <Button
                        variant={dirty(row) ? 'success' : 'outline-secondary'}
                        size="sm"
                        disabled={!dirty(row) || savingId === row.id}
                        onClick={() => saveRow(row)}
                      >
                        {savingId === row.id ? <Spinner animation="border" size="sm" /> : <FaSave />}
                      </Button>
                    </td>
                    <td>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        title={
                          isSelf
                            ? 'Cannot delete your own account'
                            : isSuper
                              ? 'Django superusers must be removed in Django Admin'
                              : isLastActiveAdmin
                                ? 'Cannot delete the last active app admin'
                                : 'Permanently delete this user'
                        }
                        disabled={!canDelete || deletingId === row.id || savingId === row.id}
                        onClick={() => {
                          setDeleteConfirmText('')
                          setDeleteTarget(row)
                        }}
                      >
                        {deletingId === row.id ? (
                          <Spinner animation="border" size="sm" />
                        ) : (
                          <FaTrash />
                        )}
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </Table>
          {filtered.length === 0 && <div className="p-4 text-center text-muted">No users match.</div>}
        </div>
      )}

      <Modal show={!!deleteTarget} onHide={() => !deletingId && setDeleteTarget(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete user permanently?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {deleteTarget && (
            <>
              <p className="mb-2">
                This will <strong>permanently remove</strong> <code>{deleteTarget.username}</code> and related records
                (orders, products, etc.) according to the database. This cannot be undone from this screen.
              </p>
              <p className="text-muted small mb-0">Type the username to confirm:</p>
              <Form.Control
                className="mt-2"
                placeholder={deleteTarget.username}
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                autoComplete="off"
              />
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => {
              setDeleteTarget(null)
              setDeleteConfirmText('')
            }}
            disabled={!!deletingId}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={confirmDelete}
            disabled={
              !!deletingId ||
              deleteConfirmText.trim() !== (deleteTarget?.username ?? '')
            }
          >
            {deletingId ? 'Deleting…' : 'Delete permanently'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  )
}
