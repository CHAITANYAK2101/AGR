import React, { useEffect, useMemo, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Card, Badge, Button, Form } from 'react-bootstrap'
import { getAllAddress } from '../actions/userActions'
import { useHistory } from "react-router-dom";
import { Link } from 'react-router-dom'
import { FaMapMarkerAlt, FaCheckCircle, FaPlus } from 'react-icons/fa'
import '../styles/addressPicker.css'
import { formatBillingAddressLine } from '../utils/formatAddress'


function UserAddressComponent({ handleAddressId }) {

    let history = useHistory()
    const dispatch = useDispatch()
    const [selectedId, setSelectedId] = useState(null)

    const updatehandleAddressId = (id) => {
        handleAddressId(id)
        setSelectedId(id)
    }

    // login reducer
    const userLoginReducer = useSelector(state => state.userLoginReducer)
    const { userInfo } = userLoginReducer

    // get address list reducer
    const getAllAddressesOfUserReducer = useSelector(state => state.getAllAddressesOfUserReducer)
    const { addresses } = getAllAddressesOfUserReducer

    useEffect(() => {
        if (!userInfo) {
            history.push("/login")
        } else {
            dispatch(getAllAddress())
        }
    }, [dispatch, history, userInfo])

    const list = useMemo(() => (addresses || []).slice(), [addresses])


    return (
        <div className="address-picker">
            <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="fw-bold text-success d-flex align-items-center gap-2">
                    <FaMapMarkerAlt /> Select delivery address
                </div>
                <Link to="/all-addresses/" className="text-decoration-none">
                    <Button size="sm" variant="outline-success" className="d-inline-flex align-items-center gap-2">
                        <FaPlus /> Add / Edit
                    </Button>
                </Link>
            </div>

            {!list.length ? (
                <Card className="address-empty">
                    <Card.Body className="text-center p-3">
                        <div className="fw-bold mb-1">No saved addresses</div>
                        <div className="text-muted small mb-2">Add a delivery address to continue.</div>
                        <Link to="/all-addresses/" className="text-decoration-none">
                            <Button variant="success" size="sm" className="d-inline-flex align-items-center gap-2">
                                <FaPlus /> Add address
                            </Button>
                        </Link>
                    </Card.Body>
                </Card>
            ) : (
                <div className="d-flex flex-column gap-2">
                    {list.map((address) => {
                        const active = selectedId === address.id
                        return (
                            <Card
                                key={address.id}
                                className={`address-card ${active ? 'address-card--active' : ''}`}
                                onClick={() => updatehandleAddressId(address.id)}
                                role="button"
                            >
                                <Card.Body className="p-3">
                                    <div className="d-flex align-items-start justify-content-between gap-2">
                                        <div className="d-flex align-items-start gap-2" style={{ minWidth: 0 }}>
                                            <Form.Check
                                                type="radio"
                                                name="addressId"
                                                checked={active}
                                                onChange={() => updatehandleAddressId(address.id)}
                                                className="mt-1"
                                            />
                                            <div style={{ minWidth: 0 }}>
                                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                                    <div className="fw-bold text-truncate">{address.name}</div>
                                                    {active && (
                                                        <Badge bg="success" className="d-inline-flex align-items-center gap-1">
                                                            <FaCheckCircle /> Selected
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="text-muted small mt-1">
                                                    {formatBillingAddressLine(address)}
                                                </div>
                                                {address.phone_number && (
                                                    <div className="text-muted small mt-1">
                                                        Phone: {address.phone_number}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Card.Body>
                            </Card>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default UserAddressComponent
