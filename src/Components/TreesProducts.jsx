import { Trees, User, LogOut, ShoppingBag, ShoppingCart, Plus, Minus, ArrowRight, } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router';
import { supabase } from '../lib/supaBaseClient';
import Footer from './Footer';

// const TREE_CATALOG = [
//   {
//     id: 'neem',
//     name: 'Neem (Azadirachta indica)',
//     category: 'free',
//     price: 0,
//     description:
//       'Fast-growing shade & natural air purifier for streets and schools.',
//     image:
//       'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=800&q=80',
//     alt: 'Neem tree sapling',
//   },
//   {
//     id: 'mango',
//     name: 'Grafted Mango',
//     category: 'fruit',
//     price: 300,
//     description:
//       'Fruit-bearing community tree ideal for schoolyards and parks.',
//     image:
//       'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80',
//     alt: 'Grafted Mango tree sapling',
//   },
//   {
//     id: 'shisham',
//     name: 'Shisham (Rosewood)',
//     category: 'free',
//     price: 0,
//     description: 'Hardy native canopy built for hot summers and roadsides.',
//     image:
//       'https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=800&q=80',
//     alt: 'Shisham tree sapling',
//   },
//   {
//     id: 'amaltas',
//     name: 'Amaltas (Golden Shower)',
//     category: 'flowering',
//     price: 200,
//     description: 'Bright yellow spring blossoms that attract pollinators.',
//     image:
//       'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80',
//     alt: 'Amaltas golden shower sapling',
//   },
//   {
//     id: 'guava',
//     name: 'Guava (Amrood)',
//     category: 'fruit',
//     price: 250,
//     description:
//       'Compact fruit tree great for neighbourhood parks and courtyards.',
//     image:
//       'https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?auto=format&fit=crop&w=800&q=80',
//     alt: 'Guava fruit tree sapling',
//   },
// ];

const CATEGORIES = [
  { id: 'all', label: 'All Trees' },
  { id: 'free', label: 'Free Shade' },
  { id: 'fruit', label: 'Fruit Trees' },
  { id: 'flowering', label: 'Flowering' },
];


export default function TreesProducts() {
  
  const navigate = useNavigate();
  const [trees, setTrees] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState({});
  const [id] = useState(() => crypto.randomUUID())
  const GUEST_LOGIN_PATH = `/auth/login/${id}`;

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const nextUser = session?.user ?? null;
        setUser(nextUser);

        if (!nextUser) {
          setCart({});
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function fetchTrees() {
      const { data, error } = await supabase.from('trees').select('*');
      
      if (error) {
        console.error('Error fetching trees from Supabase:', error.message);
      } else {
        console.log('Successfully fetched trees:', data);
        setTrees(data || []);
      }
    }
    fetchTrees();
  }, []);


  const updateCart = (id, delta) => {
    setCart((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }));
  };

  const filteredTrees = useMemo(() => {
    if (selectedCategory === 'all') return trees;
    return trees.filter((tree) => tree.category === selectedCategory);
  }, [selectedCategory, trees]);

  const { totalQty, totalPrice } = useMemo(() => {
    return trees.reduce(
      (acc, tree) => {
        const qty = cart[tree.id] || 0;
        acc.totalQty += qty;
        acc.totalPrice += qty * tree.price;
        return acc;
      },
      { totalQty: 0, totalPrice: 0 }
    );
  }, [cart, trees]);

  const handleCheckout = () => {
    navigate('/donate/area', {
      state: {
        cart,
        totalQty,
        totalPrice,
      },
    });
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Error logging out:', error.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      {/* Responsive Sticky Top Bar */}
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

          {user ? (
            <>
              <nav
                aria-label="Primary navigation"
                className="hidden lg:flex items-center gap-8"
              >
                <Link
                  to="/"
                  className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
                >
                  Homepage
                </Link>
                <Link
                  to="/donate-tree"
                  aria-current="page"
                  className="font-label text-sm font-semibold text-primary"
                >
                  Tree Products
                </Link>
                <Link
                  to="/dashboard"
                  className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
                >
                  My Planted Trees
                </Link>
              </nav>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 min-h-10 rounded-full bg-surface-container-low text-on-surface-container hover:bg-primary-container font-label text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Log Out</span>
                </button>

                <Link
                  to="/add-to-cart"
                  onClick={handleCheckout}
                  aria-label={`View cart with ${totalQty} trees`}
                  className="relative inline-flex items-center gap-1.5 px-3.5 sm:px-4 min-h-10 rounded-full bg-primary-container text-on-primary-container hover:bg-outline-variant font-label text-xs sm:text-sm font-semibold transition-colors duration-150"
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Cart</span>
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-on-primary font-label text-xs font-bold tabular-nums">
                    {totalQty}
                  </span>
                </Link>
              </div>
            </>
          ) : (
            <>
              <nav
                aria-label="Primary navigation"
                className="hidden lg:flex items-center gap-6 lg:gap-8"
              >
                <Link
                  to="/donate-tree"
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

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <Link
                  to={GUEST_LOGIN_PATH}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 min-h-10 rounded-full bg-primary-container text-on-primary-container hover:bg-outline-variant font-label text-xs sm:text-sm font-semibold transition-colors duration-150"
                >
                  <User className="w-4 h-4" aria-hidden="true" />
                  <span>My Trees</span>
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

      {/* Main Responsive Catalog Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-32 flex flex-col gap-6 sm:gap-8">
        {/* Page Heading + Category Filter Chips */}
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

          {/* Category Filter Tabs */}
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
                  className={`shrink-0 px-4 py-2 rounded-full font-label text-xs sm:text-sm font-semibold transition-colors duration-150 ${
                    isSelected
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-lowest border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/40'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Responsive Product Grid: 1 Col Mobile -> 2 Cols Tablet -> 3 Cols Laptop/Desktop */}
        <section
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          aria-label="Tree products"
        >
          {filteredTrees.map((tree) => {
            const qty = cart[tree.id] || 0;
            const isFree = tree.price === 0;

            return (
              <article
                key={tree.id}
                className="bg-surface-lowest rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/50 flex flex-col justify-between hover:border-primary/40 transition-colors"
              >
                <div>
                  {/* Sapling Image & Price Badge */}
                  <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-surface-container-low">
                    <img
                      src={tree.image}
                      alt={tree.alt}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                    <span
                      className={`absolute top-3 right-3 px-3 py-1 rounded-full font-label text-xs font-bold tabular-nums shadow-[0_4px_12px_rgba(0,0,0,0.08)] ${
                        isFree
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-secondary-container text-on-secondary-container'
                      }`}
                    >
                      {isFree
                        ? 'FREE'
                        : `PKR ${tree.price.toLocaleString('en-US')}`}
                    </span>
                  </div>

                  {/* Tree Title & Environmental Benefit */}
                  <div className="p-5 sm:p-6 pb-3 flex flex-col gap-1.5">
                    <h2 className="font-title text-base sm:text-lg font-bold text-on-surface">
                      {tree.name}
                    </h2>
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      {tree.description}
                    </p>
                  </div>
                </div>

                {/* Add to Cart / Quantity Stepper Controls */}
                <div className="p-5 sm:p-6 pt-3">
                  {!user ? (
                    <Link
                      to={GUEST_LOGIN_PATH}
                      className="w-full inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-primary font-label text-sm sm:text-[15px] font-semibold transition-colors duration-150 hover:bg-primary-container"
                    >
                      Log in to add trees
                    </Link>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => updateCart(tree.id, 1)}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-hover active:scale-[0.99] font-label text-sm sm:text-[15px] font-semibold transition-all duration-150"
                    >
                      <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                      <span>Add to Cart</span>
                    </button>
                  ) : (
                    <div className="w-full flex items-center justify-between gap-3 bg-primary-container rounded-xl px-3 py-1.5 min-h-[44px]">
                      <button
                        type="button"
                        onClick={() => updateCart(tree.id, -1)}
                        aria-label={`Remove ${tree.name}`}
                        className="w-9 h-9 rounded-full bg-surface-lowest text-primary hover:bg-surface-container-low flex items-center justify-center transition-colors shadow-xs"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <span className="font-title text-sm sm:text-base font-bold text-primary tabular-nums">
                        {qty} in cart
                      </span>

                      <button
                        type="button"
                        onClick={() => updateCart(tree.id, 1)}
                        aria-label={`Add ${tree.name}`}
                        className="w-9 h-9 rounded-full bg-primary text-on-primary hover:bg-primary-hover flex items-center justify-center transition-colors shadow-xs"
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

      {/* Sticky Responsive Bottom Cart Summary Bar */}
      {user && (
      <footer className="sticky bottom-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-t border-outline-variant shadow-[0_-4px_20px_rgba(0,0,0,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-4">
            <span className="font-title text-base sm:text-lg font-bold text-on-surface tabular-nums">
              {totalQty === 1 ? '1 tree in cart' : `${totalQty} trees in cart`}
            </span>
            <span className="font-label text-xs sm:text-sm font-bold text-primary tabular-nums">
              {totalPrice === 0
                ? 'Total: FREE'
                : `Total: PKR ${totalPrice.toLocaleString('en-US')}`}
       </span>
          </div>

          <Link 
            to={`/add-to-cart`}
            onClick={handleCheckout}
            disabled={totalQty === 0}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 sm:px-8 py-3 rounded-xl bg-primary text-on-primary font-label text-sm sm:text-[15px] font-semibold hover:bg-primary-hover disabled:opacity-50 disabled:pointer-events-none active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
          >
            <span>Checkout</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </footer>
      )}
      <Footer/>
    </div>
  );
}