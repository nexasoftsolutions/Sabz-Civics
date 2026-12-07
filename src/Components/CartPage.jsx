import { ArrowLeft, ArrowRight, Plus, Minus, Trees } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { changeCartItem } from "../store/cartSlice";
import { useRouteId } from "../hooks/useRouteId";
import Footer from "./Footer";

export default function CartPage() {

  const routeId = useRouteId();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);

  const toQty = (item) => Number(item.qty) || 0;
  const toPrice = (item) => Number(item.price) || 0;

  const totalQty = cartItems.reduce((total, item) => total + toQty(item), 0);
  const totalPrice = cartItems.reduce(
    (total, item) => total + toQty(item) * toPrice(item),
    0,
  );

  const adjustQty = (tree, delta) => {
    dispatch(changeCartItem({ tree, delta }));
  };

  const handleContinue = () => {
    if (totalQty === 0) return;

    const selectedTrees = cartItems
      .filter((item) => toQty(item) > 0)
      .map((item) => ({ ...item, qty: toQty(item), price: toPrice(item) }));

    navigate(`/select-area/${routeId}`, {
      state: {
        ...location.state,
        selectedTrees,
        totalQty,
        totalPrice,
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={`/donate-tree/${routeId}`}
              aria-label="Back to tree products"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface-container hover:bg-primary-container transition-colors duration-150"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </Link>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-primary font-headline text-sm font-bold">
                <Trees className="w-4 h-4" aria-hidden="true" />
                <span>Sabz Civic</span>
              </span>
              <span className="hidden sm:inline text-outline-variant">•</span>
              <span className="font-label text-xs sm:text-sm font-semibold text-primary tabular-nums">
                Step 1 of 4: Select Tree
              </span>
            </div>

            <span className="w-10" aria-hidden="true" />
          </div>

          <div
            className="w-full h-1.5 rounded-full bg-surface-container-low overflow-hidden"
            role="progressbar"
            aria-valuenow={25}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Step 1 of 4: Select Tree"
          >
            <div className="h-full w-1/4 rounded-full bg-primary transition-all duration-300" />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-32 flex flex-col gap-6 sm:gap-8">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
              Your cart
            </h1>
            <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-prose">
              Review the trees you added before choosing a planting area.
            </p>
          </div>
        </section>

        {cartItems.length === 0 ? (
          <section className="rounded-2xl border border-outline-variant bg-surface-lowest p-8 text-center">
            <p className="font-title text-lg font-semibold text-on-surface">
              Your cart is empty.
            </p>
            <Link
              to={`/donate-tree/${routeId}`}
              className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 font-label text-sm font-semibold text-on-primary hover:bg-primary-hover"
            >
              Browse trees
            </Link>
          </section>
        ) : (
          <section
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
            aria-label="Trees in your cart"
          >
            {cartItems.map((tree) => {
              const qty = toQty(tree);
              const price = toPrice(tree);
              const isFree = price === 0;

              return (
              <article
                key={tree.id}
                className="bg-surface-lowest rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-primary/60 flex flex-col justify-between gap-4"
              >
                <div className="grid grid-cols-[88px_1fr] lg:grid-cols-1 gap-3.5 sm:gap-4 items-center lg:items-stretch">
                  <div className="relative w-22 h-22 lg:w-full lg:h-44 rounded-xl overflow-hidden bg-surface-container-low shrink-0">
                    {tree.image_url && (
                      <img
                        src={tree.image_url}
                        alt={`${tree.name} tree`}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span
                      className={`hidden lg:inline-flex absolute top-3 right-3 px-3 py-1 rounded-full font-label text-xs font-bold tabular-nums shadow-sm ${
                        isFree
                          ? "bg-primary-container text-on-primary-container"
                          : "bg-secondary-container text-on-secondary-container"
                      }`}
                    >
                      {isFree
                        ? "FREE"
                        : `PKR ${price.toLocaleString("en-US")}`}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-title text-base sm:text-lg font-bold text-on-surface">
                        {tree.name}
                      </h2>
                      <span
                        className={`lg:hidden px-2.5 py-0.5 rounded-full font-label text-xs font-bold tabular-nums shrink-0 ${
                          isFree
                            ? "bg-primary-container text-on-primary-container"
                            : "bg-secondary-container text-on-secondary-container"
                        }`}
                      >
                        {isFree
                          ? "FREE"
                          : `PKR ${price.toLocaleString("en-US")}`}
                      </span>
                    </div>

                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      {tree.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                  <span className="font-label text-xs sm:text-sm font-semibold text-on-surface-variant">
                    Quantity
                  </span>

                  <div className="inline-flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => adjustQty(tree, -1)}
                      disabled={qty === 0}
                      aria-label={`Decrease ${tree.name} quantity`}
                      className="w-9 h-9 rounded-full hover:cursor-pointer bg-surface-container-low text-on-surface-container hover:bg-primary-container disabled:opacity-40 flex items-center justify-center transition-colors duration-150"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <span className="min-w-7 text-center font-title text-base font-bold text-on-surface tabular-nums">
                      {qty}
                    </span>

                    <button
                      type="button"
                      onClick={() => adjustQty(tree, 1)}
                      aria-label={`Increase ${tree.name} quantity`}
                      className="w-9 h-9 rounded-full hover:cursor-pointer bg-primary-container text-primary hover:bg-primary hover:text-on-primary flex items-center justify-center transition-colors duration-150"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
              );
            })}
          </section>
        )}
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-t border-outline-variant shadow-[0_-4px_20px_rgba(0,0,0,0.04)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-4">
            <span className="font-title text-base sm:text-lg font-bold text-on-surface tabular-nums">
              {totalQty === 1
                ? "1 tree selected"
                : `${totalQty} trees selected`}
            </span>
            <span className="font-label text-xs sm:text-sm font-bold text-primary tabular-nums">
              {totalPrice === 0
                ? "Total: FREE"
                : `Total: PKR ${totalPrice.toLocaleString("en-US")}`}
            </span>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            disabled={totalQty === 0}
            className="inline-flex items-center hover:cursor-pointer justify-center gap-2 min-h-12 px-6 sm:px-8 py-3 rounded-xl bg-primary text-on-primary font-label text-sm sm:text-[15px] font-semibold hover:bg-primary-hover disabled:opacity-50 disabled:pointer-events-none active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
          >
            <span>Continue</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </footer>

      {/* Extra space so the fixed bar never covers the site footer. */}
      <div className="pb-24">
        <Footer />
      </div>
    </div>
  );
}