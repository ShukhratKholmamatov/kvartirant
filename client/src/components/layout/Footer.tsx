import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-foreground text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Home className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">Kvartirant</span>
            </div>
            <p className="text-gray-400 text-sm">
              Find your perfect stay in Uzbekistan. Daily, weekly, and monthly rentals.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold mb-4">Explore</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/search" className="hover:text-white transition-colors">Search Properties</Link></li>
              <li><Link to="/search?city=tashkent" className="hover:text-white transition-colors">Tashkent</Link></li>
              <li><Link to="/search?city=samarkand" className="hover:text-white transition-colors">Samarkand</Link></li>
              <li><Link to="/search?city=bukhara" className="hover:text-white transition-colors">Bukhara</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">For Landlords</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/register" className="hover:text-white transition-colors">List Your Property</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} Kvartirant. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
