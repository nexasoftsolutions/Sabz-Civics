import { Trees, User, LogOut, ShoppingBag, ShoppingCart, Plus, Minus, ArrowRight } from "lucide-react";
import { changeCartItem, clearCart } from "../store/cartSlice";
import { useDispatch, useSelector } from "react-redux";
import { useState, useEffect, useMemo } from "react";
import { useRouteId } from "../hooks/useRouteId";
import { supabase } from "../lib/supaBaseClient";
import { useQuery } from "@tanstack/react-query";
import ProfileMenu from "./ProfileMenu";
import { Link } from "react-router";
import Footer from "./Footer";

const CATEGORIES = [
  { id: "all", label: "All Trees" },
  { id: "free", label: "Free Shade" },
  { id: "fruit", label: "Fruit Trees" },
  { id: "flowering", label: "Flowering" },
];

export default function TreesProducts() {

  const routeId = useRouteId();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);
  
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const GUEST_LOGIN_PATH = `/auth/login/${routeId}`;
  const [user, setUser] = useState(null);

  const treesQuery = useQuery({
    queryKey: ["trees"],
    staleTime: 5 * 60 * 1000,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.from("trees").select("*");

      if (error) throw error;
      return data ?? [];
    },
  });
  const trees = treesQuery.data ?? [];
  const cart = useMemo(
    () => Object.fromEntries(cartItems.map((item) => [item.id, Number(item.qty) || 0])),
    [cartItems],
  );
  
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);

      if (!nextUser) {
        dispatch(clearCart());
        setIsProfileOpen(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [dispatch]);

  const updateCart = (tree, delta) => {
    dispatch(changeCartItem({ tree, delta }));
  };

  const filteredTrees = useMemo(() => {
    if (selectedCategory === "all") return trees;
    return trees.filter((tree) => tree.category === selectedCategory);
  }, [selectedCategory, trees]);

  const totalQty = cartItems.reduce(
    (total, item) => total + (Number(item.qty) || 0),
    0,
  );
  const totalPrice = cartItems.reduce(
    (total, item) => total + (Number(item.qty) || 0) * (Number(item.price) || 0),
    0,
  );
  const isCheckoutDisabled = totalQty === 0;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError("");
    const { error } = await supabase.auth.signOut();
    setIsLoggingOut(false);

    if (error) {
      console.error("Error logging out:", error.message);
      setLogoutError("Could not log out. Please try again.");
    } else {
      dispatch(clearCart());
      setIsProfileOpen(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto max-[359px]:px-2.5 px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-3 max-[359px]:gap-2">
          <Link
            to={user ? `/dashboard/${routeId}` : "/"}
            className="flex items-center gap-2.5 max-[359px]:gap-1.5 focus-visible:outline-2 focus-visible:outline-primary rounded-md shrink-0"
          >
            <span className="w-9 h-9 max-[359px]:w-8 max-[359px]:h-8 md:w-10 md:h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Trees className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
            </span>
            <span className="font-headline text-base max-[359px]:text-sm md:text-lg font-bold text-primary leading-none">
              Sabz Civic
            </span>
          </Link>

          {user ? (
            <>
              <nav
                aria-label="Primary navigation"
                className="hidden lg:flex items-center gap-8"
              >
                <Link
                  to={`/donate-tree/${routeId}`}
                  aria-current="page"
                  className="font-label text-sm font-semibold text-primary"
                >
                  Tree Products
                </Link>
                <Link
                  to={`/dashboard/${routeId}`}
                  className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
                >
                  My Planted Trees
                </Link>
              </nav>

              <div className="relative flex items-center gap-2 sm:gap-3 max-[359px]:gap-1.5 shrink-0">
                <div
                  onPointerDown={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setLogoutError("");
                      setIsProfileOpen((open) => !open);
                    }}
                    aria-haspopup="true"
                    aria-expanded={isProfileOpen}
                    aria-controls="profile-menu"
                    aria-label="Log out"
                    className="inline-flex items-center gap-1.5 px-3 sm:px-4 max-[359px]:w-9 max-[359px]:justify-center max-[359px]:px-0 min-h-10 rounded-full bg-surface-container-low text-on-surface-container hover:bg-primary-container font-label text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span className="max-[359px]:hidden">Log Out</span>
                  </button>
                </div>

                <Link
                  to={`/add-to-cart/${routeId}`}
                  aria-label={`View cart with ${totalQty} trees`}
                  className="relative inline-flex items-center gap-1.5 px-3.5 sm:px-4 max-[359px]:gap-1 max-[359px]:px-2 min-h-10 rounded-full bg-primary-container text-on-primary-container hover:bg-outline-variant font-label text-xs sm:text-sm font-semibold transition-colors duration-150"
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span className="max-[359px]:hidden">Cart</span>
                  <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-on-primary font-label text-xs font-bold tabular-nums">
                    {totalQty}
                  </span>
                </Link>
                <ProfileMenu
                  isOpen={isProfileOpen}
                  name={
                    user?.user_metadata?.full_name ||
                    user?.user_metadata?.name ||
                    user?.email?.split("@")[0] ||
                    ""
                  }
                  email={user?.email || ""}
                  isLoggingOut={isLoggingOut}
                  error={logoutError}
                  onClose={() => setIsProfileOpen(false)}
                  onLogout={handleLogout}
                />
              </div>
            </>
          ) : (
            <>
              <nav
                aria-label="Primary navigation"
                className="hidden lg:flex items-center gap-6 lg:gap-8"
              >
                <Link
                  to={`/donate-tree/${routeId}`}
                  aria-current="page"
                  className="font-label text-sm font-semibold text-primary"
                >
                  Trees for My Area
                </Link>
                <Link
                  to="/#how-it-works"
                  className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
                >
                  How It Works
                </Link>
                <Link
                  to="/#faq"
                  className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
                >
                  Frequently Asked Questions
                </Link>
              </nav>

              <div className="flex items-center gap-2 sm:gap-3 max-[359px]:gap-1.5 shrink-0">
                <Link
                  to={GUEST_LOGIN_PATH}
                  aria-label="My planted trees"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 max-[359px]:w-9 max-[359px]:justify-center max-[359px]:px-0 min-h-10 rounded-full bg-primary-container text-on-primary-container hover:bg-outline-variant font-label text-xs sm:text-sm font-semibold transition-colors duration-150"
                >
                  <User className="w-4 h-4" aria-hidden="true" />
                  <span className="max-[359px]:hidden">My Trees</span>
                </Link>
                <Link
                  to={GUEST_LOGIN_PATH}
                  className="hidden lg:inline-flex items-center gap-2 px-4 sm:px-5 min-h-10 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-xs sm:text-sm font-semibold transition-colors duration-150 shadow-sm"
                >
                  <Trees className="w-4 h-4" aria-hidden="true" />
                  <span>Donate a Tree</span>
                </Link>
              </div>
            </>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-32 flex flex-col gap-6 sm:gap-8">
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
              Native Tree Catalog
            </h1>
            <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-2xl">
              Add one or more saplings to your cart. Free civic trees and
              sponsored fruit saplings are ready for planting.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter tree categories"
            className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0"
          >
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`shrink-0 px-4 py-2 hover:cursor-pointer rounded-full font-label text-xs sm:text-sm font-semibold transition-colors duration-150 ${
                    isSelected
                      ? "bg-primary text-on-primary shadow-sm"
                      : "bg-surface-lowest border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/40"
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </section>

        {treesQuery.isLoading && (
          <p role="status" className="text-sm text-on-surface-variant">
            Loading tree products...
          </p>
        )}
        {treesQuery.error && (
          <p role="alert" className="text-sm text-red-700">
            Could not load tree products. Please refresh and try again.
          </p>
        )}
        <section
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          aria-label="Tree products"
        >
          {!treesQuery.isLoading &&
            !treesQuery.error &&
            filteredTrees.length === 0 && (
              <p className="md:col-span-2 lg:col-span-3 text-sm text-on-surface-variant">
                No trees are available in this category.
              </p>
            )}
          {filteredTrees.map((tree) => {
            const qty = cart[tree.id] || 0;
            const price = Number(tree.price) || 0;
            const isFree = price === 0;

            return (
              <article
                key={tree.id}
                className="bg-surface-lowest rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/50 flex flex-col justify-between hover:border-primary/40 transition-colors"
              >
                <div>
                  <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-surface-container-low">
                    {tree.image_url && (
                      <img
                        src={tree.image_url}
                        alt={`${tree.name} tree`}
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <span
                      className={`absolute top-3 right-3 px-3 py-1 rounded-full font-label text-xs font-bold tabular-nums shadow-[0_4px_12px_rgba(0,0,0,0.08)] ${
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

                  <div className="p-5 sm:p-6 pb-3 flex flex-col gap-1.5">
                    <h2 className="font-title text-base sm:text-lg font-bold text-on-surface">
                      {tree.name}
                    </h2>
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      {tree.description}
                    </p>
                  </div>
                </div>

                <div className="p-5 sm:p-6 pt-3">
                  {!user ? (
                    <Link
                      to={GUEST_LOGIN_PATH}
                      className="w-full inline-flex items-center justify-center min-h-11 px-4 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-primary font-label text-sm sm:text-[15px] font-semibold transition-colors duration-150 hover:bg-primary-container"
                    >
                      Log in to add trees
                    </Link>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => updateCart(tree, 1)}
                      className="w-full inline-flex items-center hover:cursor-pointer justify-center gap-2 min-h-11 px-4 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-hover active:scale-[0.99] font-label text-sm sm:text-[15px] font-semibold transition-all duration-150"
                    >
                      <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                      <span>Add to Cart</span>
                    </button>
                  ) : (
                    <div className="w-full flex items-center justify-between gap-3 bg-primary-container rounded-xl px-3 py-1.5 min-h-11">
                      <button
                        type="button"
                        onClick={() => updateCart(tree, -1)}
                        aria-label={`Remove ${tree.name}`}
                        className="w-9 h-9 rounded-full hover:cursor-pointer bg-surface-lowest text-primary hover:bg-surface-container-low flex items-center justify-center transition-colors shadow-xs"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <span className="font-title text-sm sm:text-base font-bold text-primary tabular-nums">
                        {qty} in cart
                      </span>

                      <button
                        type="button"
                        onClick={() => updateCart(tree, 1)}
                        aria-label={`Add ${tree.name}`}
                        className="w-9 h-9 rounded-full hover:cursor-pointer bg-primary text-on-primary hover:bg-primary-hover flex items-center justify-center transition-colors shadow-xs"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      </main>

      {user && (
        <footer className="sticky bottom-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-t border-outline-variant shadow-[0_-4px_20px_rgba(0,0,0,0.04)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-4">
              <span className="font-title text-base sm:text-lg font-bold text-on-surface tabular-nums">
                {totalQty === 1
                  ? "1 tree in cart"
                  : `${totalQty} trees in cart`}
              </span>
              <span className="font-label text-xs sm:text-sm font-bold text-primary tabular-nums">
                {totalPrice === 0
                  ? "Total: FREE"
                  : `Total: PKR ${totalPrice.toLocaleString("en-US")}`}
              </span>
            </div>

            <Link
              to={`/add-to-cart/${routeId}`}
              aria-disabled={isCheckoutDisabled}
              tabIndex={isCheckoutDisabled ? -1 : undefined}
              onClick={(event) => {
                if (isCheckoutDisabled) event.preventDefault();
              }}
              className={`inline-flex items-center justify-center gap-2 min-h-12 px-6 sm:px-8 py-3 rounded-xl bg-primary text-on-primary font-label text-sm sm:text-[15px] font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)] ${isCheckoutDisabled ? "pointer-events-none opacity-50" : ""}`}
            >
              <span>Checkout</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        </footer>
      )}
      <Footer />
    </div>
  );
}