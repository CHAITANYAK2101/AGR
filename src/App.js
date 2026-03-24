import React from 'react'
import { BrowserRouter as Router, Route, Switch } from 'react-router-dom'
import ProductListPage from './pages/ProductsListPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import CheckoutPage from './pages/CheckoutPage'
import NavBar from './components/Navbar'
import PaymentStatus from './components/PaymentStatus'
import Login from './pages/LoginPage'
import Register from './pages/RegisterPage'
import CardUpdatePage from './pages/CardUpdatePage'
import CardDetailsPage from './pages/CardDetailsPage'
import AccountPage from './pages/AccountPage'
import AccountUpdatePage from './pages/AccountUpdatePage'
import DeleteUserAccountPage from './pages/DeleteUserAccountPage'
import AllAddressesOfUserPage from './pages/AllAddressesOfUserPage'
import AddressUpdatePage from './pages/AddressUpdatePage'
import OrdersListPage from './pages/OrdersListPage'
import ProductCreatePage from './pages/ProductCreatePage'
import ProductUpdatePage from './pages/ProductUpdatePage'
import NotFound from './pages/NotFoundPage'
import Landing from './landing/Landing'
import ComparePage from './pages/ComparePage'
import CartPage from './pages/CartPage'
import CartCheckoutPage from './pages/CartCheckoutPage'
import ProtectedRoute from './components/ProtectedRoute'
import FarmerDashboard from './pages/FarmerDashboard'
import BuyerDashboard from './pages/BuyerDashboard'
import HarvestCalendarPage from './pages/HarvestCalendarPage'
import DashboardPage from './pages/DashboardPage'
import BuyerLoginPage from './pages/BuyerLoginPage'
import FarmerLoginPage from './pages/FarmerLoginPage'
import AdminDashboard from './pages/AdminDashboard'
import AdminUsersPage from './pages/AdminUsersPage'

const App = () => {

  return (
    <div>
      <Router>
        <NavBar />
        <div className="container mt-4">
          <Switch>

            <Route path="/" component={ProductListPage} exact />
           <Route path="/landing" component={Landing} exact />
           <Route path="/compare" component={ComparePage} exact />
           <Route path="/cart/checkout" component={CartCheckoutPage} exact />
           <Route path="/cart" component={CartPage} exact />
           <ProtectedRoute path="/admin/users" roles={["ADMIN"]} component={AdminUsersPage} exact />
           <ProtectedRoute path="/admin" roles={["ADMIN"]} component={AdminDashboard} exact />
           <ProtectedRoute path="/dashboard" roles={["BUYER","FARMER"]} component={DashboardPage} exact />
           <ProtectedRoute path="/farmer" roles={["FARMER","ADMIN"]} component={FarmerDashboard} exact />
           <ProtectedRoute path="/buyer" roles={["BUYER","FARMER"]} component={BuyerDashboard} exact />
           <ProtectedRoute path="/harvest-calendar" roles={["FARMER"]} component={HarvestCalendarPage} exact />

            <Route path="/new-product/" component={ProductCreatePage} exact />
            <Route path="/product/:id/" component={ProductDetailsPage} exact />
            <Route path="/product-update/:id/" component={ProductUpdatePage} exact />
            <Route path="/product/:id/checkout/" component={CheckoutPage} exact />
            <Route path="/payment-status" component={PaymentStatus} exact />
            <Route path="/login" component={Login} exact />
            <Route path="/login/buyer" component={BuyerLoginPage} exact />
            <Route path="/login/farmer" component={FarmerLoginPage} exact />
            <Route path="/register" component={Register} exact />
            <Route path="/account" component={AccountPage} exact />
            <Route path="/account/update/" component={AccountUpdatePage} exact />
            <Route path="/account/delete/" component={DeleteUserAccountPage} exact />
            <Route path="/stripe-card-details" component={CardDetailsPage} exact />
            <Route path="/stripe-card-update" component={CardUpdatePage} exact />
            <Route path="/all-addresses/" component={AllAddressesOfUserPage} exact />
            <Route path="/all-addresses/:id/" component={AddressUpdatePage} exact />
            <Route path="/all-orders/" component={OrdersListPage} exact />
            <Route path="" component={NotFound} exact />
          </Switch>
        </div>
      </Router>
    </div >
  )
}

export default App
