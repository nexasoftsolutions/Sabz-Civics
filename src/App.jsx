import SelectDetailsPage from "./Components/SelectDetailsPage"
import SelectAreaPage from "./Components/SelectAreaPage"
import TreesProducts from "./Components/TreesProducts"
import ThankYouPage from "./Components/ThankyouPage"
import ForgotPassword from "./Auth/ForgotPassword"
import PaymentPage from "./Components/PaymentPage"
import Dashboard from "./Components/Dashboard"
import LandingPage from "./pages/LandingPage"
import CartPage from "./Components/CartPage"
import { Route, Routes } from "react-router"
import SignUp from "./Auth/Signup"
import Login from "./Auth/Login"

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
