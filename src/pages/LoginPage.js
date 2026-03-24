import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { Form, Button, Row, Col } from 'react-bootstrap'
import { login } from '../actions/userActions'
import Message from '../components/Message';


function LoginPage({ history }) {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")

    const dispatch = useDispatch()

    // reducer
    const userLoginReducer = useSelector(state => state.userLoginReducer)
    const { error, userInfo } = userLoginReducer

    useEffect(() => {
        if (userInfo) {
            const role = userInfo.role || (userInfo.user && userInfo.user.role)
            if (role === 'ADMIN') history.push('/admin')
            else if (role === 'FARMER') history.push('/farmer')
            else history.push('/buyer')
        }
    }, [history, userInfo])

    const submitHandler = (e) => {
        e.preventDefault()
        dispatch(login(username, password))
    }

    return (
        <div className="max-w-xl mx-auto p-4">
            <Row className='justify-content-md-center'>
                <Col xs={12} md={12}>                    
                    <h1 className="text-2xl font-semibold mb-3">Sign In</h1>                    
                    {error && <Message variant='danger'>{error}</Message>}
                    <Form onSubmit={submitHandler} className="space-y-3">
                        <Form.Group controlId='username'>
                            <Form.Label>
                                Username
                    </Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="enter username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            >
                            </Form.Control>
                        </Form.Group>

                        <Form.Group controlId='password'>
                            <Form.Label>
                                Password
                    </Form.Label>
                            <Form.Control
                                type="password"
                                placeholder="enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            >
                            </Form.Control>
                        </Form.Group>

                        <Button type="submit" variant='primary' className="w-full">Sign In</Button>
                    </Form>

                    <Row className="py-3">
                        <Col>
                            Do not have an account?
                    <Link
                                to={`/register`}
                            > Register</Link>
                        </Col>
                    </Row>
                </Col>
            </Row>
        </div>

    )
}

export default LoginPage