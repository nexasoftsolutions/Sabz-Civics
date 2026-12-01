import { Route, Routes } from "react-router"
import LandingPage from "./pages/LandingPage"
import Login from "./Auth/Login"
import SignUp from "./Auth/Signup"
import ForgotPassword from "./Auth/ForgotPassword"
import Dashboard from "./Components/Dashboard"
import TreesProducts from "./Components/TreesProducts"
import CartPage from "./Components/CartPage"
import SelectAreaPage from "./Components/SelectAreaPage"
import SelectDetailsPage from "./Components/SelectDetailsPage"
import PaymentPage from "./Components/PaymentPage"
import ThankYouPage from "./Components/ThankyouPage"

const App = () => {
  return (
    <>
      <Routes>
        <Route index path="/" element={<LandingPage/>} />

        <Route path="/auth/login" element={<Login/>} />
        <Route path="/auth/signup" element={<SignUp/>} />
        <Route path="/auth/forgot-password" element={<ForgotPassword/>} />

        <Route path="/dashboard" element={<Dashboard/>} /> //:id
        <Route path="/donate-tree" element={<TreesProducts/>} />
        <Route path="/add-to-cart" element={<CartPage/>} />
        <Route path="/select-area" element={<SelectAreaPage/>} />
        <Route path="/select-details" element={<SelectDetailsPage/>} />
        <Route path="/process-payment" element={<PaymentPage/>} />
        <Route path="/thankyou" element={<ThankYouPage/>} />
      </Routes>
    </>
  )
}

export default App
