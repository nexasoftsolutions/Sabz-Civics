import React from 'react'
import { Link } from 'react-router'
import {
  Trees,
  Mail,
  Phone,
} from 'lucide-react'

const Footer = () => {
  return (
    <>
      
            {/* Responsive Full Civic Footer */}
            <footer className="bg-surface-lowest border-t border-outline-variant mt-10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col gap-8">
                {/* Top Multi-Column Grid: 1 Col Mobile -> 2 Cols Tablet -> 4 Cols Desktop */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {/* Column 1: Brand & Tagline */}
                  <div className="flex flex-col gap-3">
                    <Link to="/" className="flex items-center gap-2.5 self-start">
                      <span className="w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
                        <Trees className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="font-headline text-base font-bold text-primary">
                        SabzCivic
                      </span>
                    </Link>
                    <p className="font-body text-sm text-on-surface-variant text-pretty max-w-xs">
                      Transparent neighbourhood tree plantation across local Union
                      Councils.
                    </p>
                  </div>
      
                  {/* Column 2: Explore */}
                  <nav aria-label="Explore all routes" className="flex flex-col gap-3">
                    <h2 className="font-label text-xs font-bold text-primary uppercase tracking-wider">
                      Explore
                    </h2>
                    <ul className="flex flex-col gap-2">
                      <li>
                        <Link
                          to="/"
                          className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
                        >
                          Homepage
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/products"
                          className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
                        >
                          Tree Products
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/donate/area"
                          className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
                        >
                          Donate a Tree
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/my-trees"
                          className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
                        >
                          My Planted Trees
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/login"
                          className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
                        >
                          Log In
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/signup"
                          className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
                        >
                          Sign Up
                        </Link>
                      </li>
                    </ul>
                  </nav>
      
                  {/* Column 3: Policies */}
                  <nav aria-label="Legal and policies" className="flex flex-col gap-3">
                    <h2 className="font-label text-xs font-bold text-primary uppercase tracking-wider">
                      Policies
                    </h2>
                    <ul className="flex flex-col gap-2">
                      <li>
                        <Link
                          to="/terms"
                          className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
                        >
                          Terms &amp; Conditions
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/privacy"
                          className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
                        >
                          Privacy Policy
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/refund-policy"
                          className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
                        >
                          Refund &amp; Return Policy
                        </Link>
                      </li>
                    </ul>
                  </nav>
      
                  {/* Column 4: Contact Us */}
                  <div className="flex flex-col gap-2.5">
                    <h2 className="font-label text-xs font-bold text-primary uppercase tracking-wider">
                      Contact Us
                    </h2>
                    <a
                      href="mailto:hello@sabzcivic.org"
                      className="font-body text-sm text-on-surface-variant hover:text-primary break-all transition-colors"
                    >
                      hello@sabzcivic.org
                    </a>
                    <a
                      href="tel:+923004829104"
                      className="font-body text-sm text-on-surface-variant hover:text-primary tabular-nums transition-colors"
                    >
                      +92 300 4829104
                    </a>
                  </div>
                </div>
      
                {/* Bottom Copyright & Developer Credit */}
                <div className="pt-6 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-start">
                  <p className="font-label text-xs font-medium text-on-surface-variant">
                    © 2026 SabzCivic. All rights reserved.
                  </p>
                  <p className="font-label text-xs font-semibold text-primary">
                    Designed and developed by nexaSoftSolutions
                  </p>
                </div>
              </div>
            </footer>
    </>
  )
}

export default Footer
