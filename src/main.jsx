import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { StrictMode } from "react";
import { Provider } from "react-redux";
import App from "./App.jsx";
import "./index.css";
import { store } from "./store/store";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(

  <QueryClientProvider client={queryClient}>
    <Provider store={store}>
      <BrowserRouter>
        <StrictMode>
          <App />
          <ToastContainer position="bottom-right" autoClose={2000} theme="dark" />
        </StrictMode>
      </BrowserRouter>
    </Provider>
  </QueryClientProvider>
  
);
