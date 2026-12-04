import { Trees, LogOut, Plus, Leaf, Download, MapPin, Calendar } from "lucide-react";
import { useRouteId } from "../hooks/useRouteId";
import { supabase } from "../lib/supaBaseClient";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import ProfileMenu from "./ProfileMenu";
import { Link } from "react-router";
import Footer from "./Footer";

const formatOrderTrees = (trees) => {
  if (!Array.isArray(trees) || trees.length === 0) return "Tree donation";
  return trees
    .map((tree) => `${Number(tree.qty) || 0}× ${tree.name}`)
    .join(", ");
};

export default function Dashboard() {

  const routeId = useRouteId();
  const navigate = useNavigate();

  const [userProfile, setUserProfile] = useState({ name: "", email: "" });
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [ordersError, setOrdersError] = useState("");
  const [orders, setOrders] = useState([]);
  const [donationTotals, setDonationTotals] = useState({
    totalTrees: 0,
    unionCouncils: 0,
  });

  useEffect(() => {
    let isMounted = true;

    async function fetchDashboardData() {
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (!isMounted) return;
      if (userError) {
        console.error("Error fetching signed-in user:", userError.message);
        setOrdersError(userError.message);
        return;
      }
      if (!user) {
        setOrdersError("Sign in to view your donation history.");
        return;
      }

      setUserProfile({
        name:
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.email?.split("@")[0] ||
          "",
        email: user.email || "",
      });

      const [ordersResult, totalsResult] = await Promise.all([
        supabase
          .from("orders")
          .select(
            "order_code, status, trees, tehsil, union_council, plant_in_name, occasion, created_at"
          )
          .eq("user_id", user.id)
          .in("status", ["Paid", "Confirmed"])
          .order("created_at", { ascending: false }),
        supabase.rpc("get_my_donation_totals"),
      ]);

      if (!isMounted) return;
      if (ordersResult.error) {
        console.error(
          "Error fetching donation history:",
          ordersResult.error.message
        );
        setOrdersError(ordersResult.error.message);
      } else {
        setOrders(ordersResult.data || []);
      }

      if (totalsResult.error) {
        console.error(
          "Error fetching donation totals:",
          totalsResult.error.message
        );
        const totalsErrorMessage =
          totalsResult.error.code === "PGRST202"
            ? "Supabase is missing get_my_donation_totals. Run the order ownership migration in the Supabase SQL Editor, then reload the API schema cache."
            : totalsResult.error.message;
        setOrdersError((currentError) =>
          currentError
            ? `${currentError}; ${totalsErrorMessage}`
            : totalsErrorMessage
        );
        return;
      }

      const totals = totalsResult.data?.[0];
      if (!totals) {
        const errorMessage = "Donation totals were not returned.";
        console.error(errorMessage);
        setOrdersError((currentError) =>
          currentError ? `${currentError}; ${errorMessage}` : errorMessage
        );
        return;
      }

      const totalTrees = Number(totals.total_trees);
      const unionCouncils = Number(totals.union_council_count);
      if (!Number.isFinite(totalTrees) || !Number.isFinite(unionCouncils)) {
        const errorMessage = "Donation totals returned an invalid value.";
        console.error(errorMessage);
        setOrdersError((currentError) =>
          currentError ? `${currentError}; ${errorMessage}` : errorMessage
        );
        return;
      }

      setDonationTotals({ totalTrees, unionCouncils });
    }

    fetchDashboardData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError("");
    const { error } = await supabase.auth.signOut();
    setIsLoggingOut(false);

    if (error) {
      console.error("Error logging out:", error.message);
      setLogoutError(error.message);
    } else {
      setIsProfileOpen(false);
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-3">
          <Link
            to={`/dashboard/${routeId}`}
            className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-primary rounded-md shrink-0"
          >
            <span className="w-9 h-9 md:w-10 md:h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Trees className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
            </span>
            <span className="font-headline text-base md:text-lg font-bold text-primary leading-none">
              Sabz Civic
            </span>
          </Link>

          <nav
            aria-label="Dashboard navigation"
            className="hidden md:flex items-center gap-8"
          >
            <Link
              to={`/donate-tree/${routeId}`}
              className="font-label text-sm font-medium hover:cursor-pointer text-on-surface-variant hover:text-primary transition-colors"
            >
              Tree Products
            </Link>
            <Link
              to={`/dashboard/${routeId}`}
              aria-current="page"
              className="font-label text-sm hover:cursor-pointer font-semibold text-primary"
            >
              My Planted Trees
            </Link>
          </nav>

          <div className="relative flex items-center gap-2 sm:gap-3 shrink-0">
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
                className="inline-flex hover:cursor-pointer items-center gap-1.5 px-3 sm:px-4 min-h-10 rounded-full bg-surface-container-low text-on-surface-container hover:bg-primary-container font-label text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Log Out</span>
              </button>
            </div>

            <Link
              to={`/donate-tree/${routeId}`}
              aria-label="Donate a Tree"
              className="inline-flex min-w-10 items-center justify-center hover:cursor-pointer gap-1.5 px-3 sm:px-5 min-h-10 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary shadow-sm"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Donate a Tree</span>
            </Link>
            <ProfileMenu
              isOpen={isProfileOpen}
              name={userProfile.name}
              email={userProfile.email}
              isLoggingOut={isLoggingOut}
              error={logoutError}
              onClose={() => setIsProfileOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12 flex flex-col gap-8 sm:gap-10 lg:gap-12">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-2">
            <span className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-primary font-label text-xs font-semibold">
              Donor Dashboard
            </span>
            <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
              My Planted Trees
            </h1>
            <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-prose">
              Welcome back{userProfile.name ? `, ${userProfile.name}` : ""}. Track your pledges and download
              certificates anytime.
            </p>
          </div>

          <article className="lg:col-span-5 rounded-2xl bg-linear-to-br from-primary to-primary-hover text-on-primary p-6 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.06)] flex flex-col gap-5">
            <header className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-lowest/15 text-on-primary font-label text-xs font-semibold">
                <Leaf className="w-4 h-4" aria-hidden="true" />
                <span>Your Civic Impact</span>
              </span>
            </header>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="flex flex-col gap-1">
                <p className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums text-on-primary leading-none">
                  {donationTotals.totalTrees}
                </p>
                <p className="font-body text-xs sm:text-sm text-on-primary/90">
                  Trees Donated
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <p className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums text-on-primary leading-none">
                  {donationTotals.unionCouncils}
                </p>
                <p className="font-body text-xs sm:text-sm text-on-primary/90">
                  Union Councils
                </p>
              </div>
            </div>
          </article>
        </section>

        <section
          className="flex flex-col gap-4 sm:gap-6"
          aria-label="Donation history"
        >
          <div className="flex items-center justify-between gap-2 border-b border-outline-variant pb-3">
            <h2 className="font-headline text-xl sm:text-2xl font-bold text-primary">
              Donation History
            </h2>
            <span className="font-label text-xs sm:text-sm font-semibold text-on-surface-variant tabular-nums">
              {orders.length} orders
            </span>
          </div>
          {ordersError && (
            <p role="alert" className="text-sm text-red-700">
              Could not load dashboard data: {ordersError}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {orders.map((order) => (
              <article
                key={order.id}
                className="bg-surface-lowest rounded-2xl p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/50 flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors"
              >
                <div className="flex flex-col gap-3">
                  {/* Order ID & Status Pill */}
                  <header className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs sm:text-[13px] font-medium text-primary tabular-nums">
                      {order.order_code}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full font-label text-xs font-semibold ${
                        order.status === "Paid"
                          ? "bg-primary-container text-on-primary-container"
                          : "bg-secondary-container text-on-secondary-container"
                      }`}
                    >
                      {order.status}
                    </span>
                  </header>

                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-title text-base sm:text-lg font-bold text-on-surface tabular-nums">
                      {formatOrderTrees(order.trees)}
                    </h3>

                    <p className="inline-flex items-center gap-1.5 font-body text-sm text-on-surface-variant">
                      <MapPin
                        className="w-4 h-4 text-primary shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {[order.tehsil, order.union_council]
                          .filter(Boolean)
                          .join(" • ")}
                      </span>
                    </p>

                    <p className="inline-flex items-center gap-1.5 font-label text-xs font-medium text-on-surface-variant tabular-nums">
                      <Calendar
                        className="w-3.5 h-3.5 text-outline shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {order.plant_in_name
                          ? `Planted for ${order.plant_in_name}`
                          : order.occasion || "Donation"}{" "}
                        •{" "}
                        {order.created_at
                          ? new Date(order.created_at).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Date unavailable"}
                      </span>
                    </p>
                  </div>
                </div>

                <footer className="pt-3 border-t border-outline-variant">
                  <Link
                    to={`/thankyou/${routeId}?order=${order.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 rounded-xl bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary font-label text-xs sm:text-sm font-semibold transition-colors duration-150"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>View / Download Certificate</span>
                  </Link>
                </footer>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}