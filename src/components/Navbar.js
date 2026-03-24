// src/components/NavBar.js

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navbar, Nav, NavDropdown } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { logout } from '../actions/userActions';
import { useHistory } from 'react-router-dom';
import SearchBarForProducts from './SearchBarForProducts';

function NavBar() {
  const dispatch = useDispatch();
  const history = useHistory();

  const userLoginReducer = useSelector((state) => state.userLoginReducer);
  const { userInfo } = userLoginReducer;

  const MODE_KEY = 'activeMode'
  const isFarmer = userInfo && userInfo.role === 'FARMER'
  const isAppAdminRole = userInfo && userInfo.role === 'ADMIN'
  const activeMode = (() => {
    try {
      const m = localStorage.getItem(MODE_KEY)
      if (m === 'buyer' || m === 'farmer') return m
    } catch (e) {}
    return isFarmer ? 'farmer' : 'buyer'
  })()

  const setMode = (mode) => {
    try { localStorage.setItem(MODE_KEY, mode) } catch (e) {}
    history.push(mode === 'buyer' ? '/buyer' : '/farmer')
  }

  const logoutHandler = () => {
    dispatch(logout());
    history.push('/login');
    window.location.reload();
  };

  /** Platform admin: operations bar only — no shopper Compare/Cart/Dashboard in the main strip */
  if (isAppAdminRole) {
    return (
      <header style={{ position: 'sticky', top: 0, zIndex: 1000 }}>
        <Navbar
          expand="lg"
          style={{
            background: 'linear-gradient(to right, #1b2e1f, #2d4a32)',
            borderBottom: '3px solid #0f1a12',
            boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
            padding: '0.75rem 0',
            margin: 0,
          }}
          variant="dark"
        >
          <div style={{ maxWidth: '1400px', width: '100%', margin: '0 auto', padding: '0 1rem' }}>
            <LinkContainer to="/admin">
              <Navbar.Brand style={{ fontWeight: 'bold', fontSize: '1.25rem' }} className="d-flex align-items-center gap-2">
                <i className="fas fa-shield-alt" />
                <span>AgroCart <span className="d-none d-sm-inline text-white-50" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Admin</span></span>
              </Navbar.Brand>
            </LinkContainer>

            <Navbar.Toggle aria-controls="admin-navbar-nav" />
            <Navbar.Collapse id="admin-navbar-nav">
              <Nav className="me-auto align-items-center flex-wrap">
                <LinkContainer to="/admin">
                  <Nav.Link className="mx-1" style={{ fontSize: '0.95rem' }}>
                    <i className="fas fa-tachometer-alt" /> Console
                  </Nav.Link>
                </LinkContainer>
                <LinkContainer to="/admin/users">
                  <Nav.Link className="mx-1" style={{ fontSize: '0.95rem' }}>
                    <i className="fas fa-users" /> Users
                  </Nav.Link>
                </LinkContainer>
                <LinkContainer to="/all-orders/">
                  <Nav.Link className="mx-1" style={{ fontSize: '0.95rem' }}>
                    <i className="fas fa-box-open" /> Orders
                  </Nav.Link>
                </LinkContainer>
                <LinkContainer to="/farmer">
                  <Nav.Link className="mx-1" style={{ fontSize: '0.95rem' }}>
                    <i className="fas fa-tractor" /> Operations
                  </Nav.Link>
                </LinkContainer>
                <LinkContainer to="/">
                  <Nav.Link className="mx-1" style={{ fontSize: '0.95rem' }}>
                    <i className="fas fa-seedling" /> Catalog
                  </Nav.Link>
                </LinkContainer>
                <div className="mx-2" style={{ width: 'min(260px, 100%)' }}>
                  <SearchBarForProducts />
                </div>
              </Nav>

              <Nav className="align-items-center">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginLeft: '10px',
                    marginRight: '10px',
                  }}
                >
                  <span style={{ color: 'white', fontSize: '14px', fontWeight: '500', whiteSpace: 'nowrap' }}>
                    Language:
                  </span>
                  <div id="google_translate_element" />
                </div>

                <NavDropdown title={<span><i className="fas fa-user-circle" /> {userInfo.username}</span>} id="admin-user" align="end">
                  <NavDropdown.Header>Administrator</NavDropdown.Header>
                  <LinkContainer to="/admin">
                    <NavDropdown.Item>
                      <i className="fas fa-shield-alt" /> Admin console
                    </NavDropdown.Item>
                  </LinkContainer>
                  <LinkContainer to="/admin/users">
                    <NavDropdown.Item>
                      <i className="fas fa-users" /> Users
                    </NavDropdown.Item>
                  </LinkContainer>
                  <LinkContainer to="/account">
                    <NavDropdown.Item>
                      <i className="fas fa-cog" /> Account settings
                    </NavDropdown.Item>
                  </LinkContainer>
                  <NavDropdown.Divider />
                  <NavDropdown.Header className="text-muted small">Preview storefront (QA)</NavDropdown.Header>
                  <LinkContainer to="/">
                    <NavDropdown.Item>
                      <i className="fas fa-store" /> Storefront
                    </NavDropdown.Item>
                  </LinkContainer>
                  <LinkContainer to="/compare">
                    <NavDropdown.Item>
                      <i className="fas fa-balance-scale" /> Compare
                    </NavDropdown.Item>
                  </LinkContainer>
                  <LinkContainer to="/cart">
                    <NavDropdown.Item>
                      <i className="fas fa-shopping-cart" /> Cart
                    </NavDropdown.Item>
                  </LinkContainer>
                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={logoutHandler}>
                    <i className="fas fa-sign-out-alt" /> Logout
                  </NavDropdown.Item>
                </NavDropdown>
              </Nav>
            </Navbar.Collapse>
          </div>
        </Navbar>
      </header>
    );
  }

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 1000 }}>
      <Navbar
        expand="lg"
        style={{
          background: 'linear-gradient(to right,rgb(3, 76, 5), #8BC34A)',
          borderBottom: '3px solid #3e8e41',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          padding: '0.75rem 0',
          margin: 0
        }}
        variant="dark"
      >
        <div style={{ maxWidth: '1400px', width: '100%', margin: '0 auto', padding: '0 1rem' }}>
          <LinkContainer to="/">
            <Navbar.Brand style={{ fontWeight: 'bold', fontSize: '1.3rem' }}>
              <i className="fas fa-tractor mr-2"></i> AgroCart
            </Navbar.Brand>
          </LinkContainer>

          <Navbar.Toggle aria-controls="basic-navbar-nav" />

          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto align-items-center">
              <LinkContainer to="/">
                <Nav.Link className="mx-1" style={{ fontSize: '0.95rem' }}>
                  <i className="fas fa-seedling"></i> All Products
                </Nav.Link>
              </LinkContainer>
              <LinkContainer to="/compare">
                <Nav.Link className="mx-1" style={{ fontSize: '0.95rem' }}>
                  <i className="fas fa-balance-scale"></i> Compare
                </Nav.Link>
              </LinkContainer>
              <LinkContainer to="/cart">
                <Nav.Link className="mx-1" style={{ fontSize: '0.95rem' }}>
                  <i className="fas fa-shopping-cart"></i> Cart
                </Nav.Link>
              </LinkContainer>

              {userInfo && userInfo.role === "FARMER" && (
                <LinkContainer to="/harvest-calendar">
                  <Nav.Link className="mx-1" style={{ fontSize: '0.95rem' }}>
                    <i className="fas fa-calendar-alt"></i> Calendar
                  </Nav.Link>
                </LinkContainer>
              )}

              {userInfo && (
                <LinkContainer to="/dashboard">
                  <Nav.Link className="mx-1" style={{ fontSize: '0.95rem' }}>
                    <i className="fas fa-th-large"></i> Dashboard
                  </Nav.Link>
                </LinkContainer>
              )}

              {/* Farmer Mode Switch */}
              {isFarmer && (
                <NavDropdown
                  title={
                    <span style={{ fontSize: '0.95rem' }}>
                      <i className="fas fa-exchange-alt"></i> {activeMode === 'buyer' ? 'Buyer Mode' : 'Farmer Mode'}
                    </span>
                  }
                  id="mode-switch"
                  className="mx-1"
                >
                  <NavDropdown.Item onClick={() => setMode('buyer')}>
                    <i className="fas fa-shopping-basket"></i> Buyer Mode
                  </NavDropdown.Item>
                  <NavDropdown.Item onClick={() => setMode('farmer')}>
                    <i className="fas fa-tractor"></i> Farmer Mode
                  </NavDropdown.Item>
                </NavDropdown>
              )}

              {userInfo && userInfo.admin && !isAppAdminRole && (
                <LinkContainer to="/new-product/">
                  <Nav.Link className="mx-1" style={{ fontSize: '0.95rem' }}>
                    <i className="fas fa-plus-circle"></i> Add Product
                  </Nav.Link>
                </LinkContainer>
              )}

              <div className="mx-2" style={{ width: '250px' }}>
                <SearchBarForProducts />
              </div>
            </Nav>

            <Nav className="align-items-center">
              {/* Google Translate Widget with Label */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                marginLeft: '10px',
                marginRight: '10px'
              }}>
                <span style={{ 
                  color: 'white', 
                  fontSize: '14px',
                  fontWeight: '500',
                  whiteSpace: 'nowrap'
                }}>
                  Language:
                </span>
                <div id="google_translate_element"></div>
              </div>

              {userInfo ? (
                <NavDropdown
                  title={
                    <span>
                      <i className="fas fa-user-circle"></i> {userInfo.username}
                    </span>
                  }
                  id="username"
                  align="end"
                  className="text-capitalize"
                >
                  <NavDropdown.Header>
                    {isFarmer
                      ? (activeMode === 'buyer' ? 'Farmer • Buyer Mode' : 'Farmer • Farmer Mode')
                      : (userInfo.role ? userInfo.role : 'User')}
                  </NavDropdown.Header>
                  <NavDropdown.Header>Quick</NavDropdown.Header>
                  <LinkContainer to="/dashboard">
                    <NavDropdown.Item>
                      <i className="fas fa-th-large"></i> Dashboard
                    </NavDropdown.Item>
                  </LinkContainer>

                  <NavDropdown.Divider />
                  <NavDropdown.Header>Account</NavDropdown.Header>
                  <LinkContainer to="/account">
                    <NavDropdown.Item>
                      <i className="fas fa-cog"></i> Account Settings
                    </NavDropdown.Item>
                  </LinkContainer>

                  <NavDropdown.Divider />
                  <NavDropdown.Header>Buying</NavDropdown.Header>
                  <LinkContainer to="/all-addresses/">
                    <NavDropdown.Item>
                      <i className="fas fa-map-marked-alt"></i> Addresses
                    </NavDropdown.Item>
                  </LinkContainer>
                  <LinkContainer to="/stripe-card-details/">
                    <NavDropdown.Item>
                      <i className="fas fa-credit-card"></i> Payment Methods
                    </NavDropdown.Item>
                  </LinkContainer>
                  <LinkContainer to="/all-orders/">
                    <NavDropdown.Item>
                      <i className="fas fa-box-open"></i> My Orders
                    </NavDropdown.Item>
                  </LinkContainer>

                  {isFarmer && (
                    <>
                      <NavDropdown.Divider />
                      <NavDropdown.Header>Selling</NavDropdown.Header>
                      <LinkContainer to="/farmer">
                        <NavDropdown.Item>
                          <i className="fas fa-tractor"></i> Farmer Dashboard
                        </NavDropdown.Item>
                      </LinkContainer>
                      <LinkContainer to="/new-product/">
                        <NavDropdown.Item>
                          <i className="fas fa-plus-circle"></i> Add Product
                        </NavDropdown.Item>
                      </LinkContainer>
                      <LinkContainer to="/harvest-calendar">
                        <NavDropdown.Item>
                          <i className="fas fa-calendar-alt"></i> Harvest Calendar
                        </NavDropdown.Item>
                      </LinkContainer>
                    </>
                  )}

                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={logoutHandler}>
                    <i className="fas fa-sign-out-alt"></i> Logout
                  </NavDropdown.Item>
                </NavDropdown>
              ) : (
                <>
                  <LinkContainer to="/login">
                    <Nav.Link className="mx-2">
                      <i className="fas fa-sign-in-alt"></i> Login
                    </Nav.Link>
                  </LinkContainer>
                  <LinkContainer to="/register">
                    <Nav.Link className="mx-2">
                      <i className="fas fa-user-plus"></i> Register
                    </Nav.Link>
                  </LinkContainer>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </div>
      </Navbar>
    </header>
  );
}

export default NavBar;