import { useEffect } from "react"
import { toast } from "react-toastify"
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
import { supabase } from "./lib/supaBaseClient"

const App = () => {
  
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        toast.success("Signed in successfully.")
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <>
      <Routes>
        <Route index path="/" element={<LandingPage/>} />

        <Route path="/auth/login/:id" element={<Login/>} />
        <Route path="/auth/signup/:id" element={<SignUp/>} />
        <Route path="/auth/forgot-password/:id" element={<ForgotPassword/>} />

        <Route path="/dashboard" element={<Dashboard/>} /> //:id
        <Route path="/donate-tree/:id" element={<TreesProducts/>} />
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
