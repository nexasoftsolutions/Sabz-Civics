import { Link } from 'react-router';
import {
  Trees,
  LogOut,
  Plus,
  Leaf,
  Download,
  MapPin,
  Calendar,
} from 'lucide-react';
import Footer from './Footer';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supaBaseClient';
import { useNavigate } from 'react-router';

const MOCK_ORDERS = [
  {
    id: 'TREE-2026-00451',
    status: 'Paid',
    statusVariant: 'paid',
    trees: '1× Neem, 1× Mango',
    location: 'Lahore City • UC-14 Gulberg III',
    dedication: 'Planted for Haji Abdul Sattar',
    date: '26 Nov 2026',
  },
  {
    id: 'TREE-2026-00318',
    status: 'Confirmed',
    statusVariant: 'confirmed',
    trees: '2× Shisham',
    location: 'Model Town • UC-85 Model Town',
    dedication: 'General Sadaqah',
    date: '14 Oct 2026',
  },
  {
    id: 'TREE-2026-00104',
    status: 'Confirmed',
    statusVariant: 'confirmed',
    trees: '1× Neem',
    location: 'Lahore Cantt • UC-51 Cavalry Ground',
    dedication: 'Planted for Zara Khan',
    date: '02 Sep 2026',
  },
];

export default function Dashboard() {
  const [orders, setOrders] = useState([]);

const [googleFullName, setGoogleFullName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');

  useEffect(() => {
    async function getUserData() {
      // 1. await is safely inside this async function
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error) {
        console.error('Error fetching user:', error.message);
        return;
      }

      if (user) {
        setGoogleFullName(user.user_metadata?.full_name || '');
        setGoogleEmail(user.email || '');
      }
    }

    getUserData();
  }, []);
  useEffect(() => {
  async function fetchMyOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) setOrders(data);
  }
  fetchMyOrders();
}, []);

const navigate = useNavigate();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      console.error('Error logging out:', error.message);
    } else {
      // Successfully logged out, redirect to home or login page
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      {/* Responsive Sticky White Top Bar */}
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-md shrink-0"
          >
            <span className="w-9 h-9 md:w-10 md:h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Trees className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
            </span>
            <span className="font-headline text-base md:text-lg font-bold text-primary leading-none">
              Sabz Civic
            </span>
          </Link>

          {/* Desktop Center Quick Links */}
          <nav
            aria-label="Dashboard navigation"
            className="hidden md:flex items-center gap-8"
          >
            {/* <Link
              to="/"
              className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              Homepage
            </Link> */}
            <Link
              to={`/donate-tree`}
              className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              Tree Products
            </Link>
            <Link
              to={`/my-trees`}
              aria-current="page"
              className="font-label text-sm font-semibold text-primary"
            >
              My Planted Trees
            </Link>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 min-h-10 rounded-full bg-surface-container-low text-on-surface-container hover:bg-primary-container font-label text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Log Out</span>
            </button>

            <Link
              to={`/donate-tree`}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-5 min-h-10 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary shadow-sm"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Donate a Tree</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Responsive Dashboard Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12 flex flex-col gap-8 sm:gap-10 lg:gap-12">
        {/* Top Row: Welcome Header + Civic Impact Summary Card */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Welcome Text (Left 7 Cols on Desktop) */}
          <div className="lg:col-span-7 flex flex-col gap-2">
            <span className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-primary font-label text-xs font-semibold">
              Donor Dashboard
            </span>
            <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
              My Planted Trees
            </h1>
            <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-prose">
              Welcome back, Ayesha Khan. Track your pledges and download
              certificates anytime.
            </p>
          </div>

          {/* Civic Impact Gradient Card (Right 5 Cols on Desktop) */}
          <article className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-primary to-primary-hover text-on-primary p-6 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.06)] flex flex-col gap-5">
            <header className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-lowest/15 text-on-primary font-label text-xs font-semibold">
                <Leaf className="w-4 h-4" aria-hidden="true" />
                <span>Your Civic Impact</span>
              </span>
              <span className="font-label text-xs font-semibold text-on-primary/90">
                2026 Season
              </span>
            </header>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="flex flex-col gap-1">
                <p className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums text-on-primary leading-none">
                  5
                </p>
                <p className="font-body text-xs sm:text-sm text-on-primary/90">
                  Trees Donated
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <p className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums text-on-primary leading-none">
                  3
                </p>
                <p className="font-body text-xs sm:text-sm text-on-primary/90">
                  Union Councils
                </p>
              </div>
            </div>
          </article>
        </section>

        {/* Donation History Section */}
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

          {/* Responsive Grid: 1 Col Mobile -> 2 Cols Tablet -> 3 Cols Laptop/Desktop */}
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
                      {order.id}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full font-label text-xs font-semibold ${
                        order.statusVariant === 'paid'
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-secondary-container text-on-secondary-container'
                      }`}
                    >
                      {order.status}
                    </span>
                  </header>

                  {/* Tree Details */}
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-title text-base sm:text-lg font-bold text-on-surface tabular-nums">
                      {order.trees}
                    </h3>

                    <p className="inline-flex items-center gap-1.5 font-body text-sm text-on-surface-variant">
                      <MapPin
                        className="w-4 h-4 text-primary shrink-0"
                        aria-hidden="true"
                      />
                      <span>{order.location}</span>
                    </p>

                    <p className="inline-flex items-center gap-1.5 font-label text-xs font-medium text-on-surface-variant tabular-nums">
                      <Calendar
                        className="w-3.5 h-3.5 text-outline shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {order.dedication} • {order.date}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Certificate Action Footer */}
                <footer className="pt-3 border-t border-outline-variant">
                  <Link
                    to={`/thank-you?order=${order.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary font-label text-xs sm:text-sm font-semibold transition-colors duration-150"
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
      <Footer/>
    </div>
  );
}