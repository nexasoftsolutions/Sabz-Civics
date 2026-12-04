import SelectDetailsPage from "./Components/SelectDetailsPage"
import SelectAreaPage from "./Components/SelectAreaPage"
import { useAuthSession } from "./hooks/useAuthSession"
import TreesProducts from "./Components/TreesProducts"
import VolunteerPage from "./Components/VolunteerPage"
import ThankYouPage from "./Components/ThankyouPage"
import ForgotPassword from "./Auth/ForgotPassword"
import PaymentPage from "./Components/PaymentPage"
import { supabase } from "./lib/supaBaseClient"
import Dashboard from "./Components/Dashboard"
import LandingPage from "./pages/LandingPage"
import CartPage from "./Components/CartPage"
import { Route, Routes } from "react-router"
import { toast } from "react-toastify"
import SignUp from "./Auth/Signup"
import { useEffect } from "react"
import Login from "./Auth/Login"

const App = () => {

  useAuthSession()
  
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
        <Route path="/volunteer" element={<VolunteerPage/>} />

        <Route path="/auth/login/:id" element={<Login/>} />
        <Route path="/auth/signup/:id" element={<SignUp/>} />
        <Route path="/auth/forgot-password/:id" element={<ForgotPassword/>} />

        <Route path="/dashboard/:id" element={<Dashboard/>} />
        <Route path="/donate-tree/:id" element={<TreesProducts/>} />
        <Route path="/add-to-cart/:id" element={<CartPage/>} />
        <Route path="/select-area/:id" element={<SelectAreaPage/>} />
        <Route path="/select-details/:id" element={<SelectDetailsPage/>} />
        <Route path="/process-payment/:id" element={<PaymentPage/>} />
        <Route path="/thankyou/:id" element={<ThankYouPage/>} />

      </Routes>
    </>
  )
}

export default App
