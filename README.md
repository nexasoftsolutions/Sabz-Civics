# React + Vite

## Paid-order confirmation emails

After a SafePay payment is confirmed, the server sends an order confirmation to the email address on the customer's account. The email includes a plantation certificate PDF and a payment receipt PDF.

Configure these server-side environment variables in Vercel:

- `RESEND_API_KEY`: a Resend API key.
- `ORDER_EMAIL_FROM`: a sender such as `Sabz Civic <orders@your-verified-domain.com>`.

The sender domain must be verified with Resend and have its DNS records configured. Do not use the `vercel.app` project subdomain as the sender domain. Keep the API key server-side; never expose it through a `VITE_` variable.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
