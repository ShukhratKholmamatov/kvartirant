import { Link } from 'react-router-dom';
import { Home, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2.5 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center">
                <Home className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold">Kvartirant</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-5">
              Find your perfect stay in Uzbekistan. Daily, weekly, and monthly apartment rentals.
            </p>
            <div className="space-y-2.5 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0" />
                <span>Tashkent, Uzbekistan</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" />
                <span>info@kvartirant.uz</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0" />
                <span>+998 71 123 45 67</span>
              </div>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-semibold mb-5 text-white">Explore</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li><Link to="/search" className="hover:text-white transition-colors">Search Properties</Link></li>
              <li><Link to="/search?city=Tashkent" className="hover:text-white transition-colors">Tashkent</Link></li>
              <li><Link to="/search?city=Samarkand" className="hover:text-white transition-colors">Samarkand</Link></li>
              <li><Link to="/search?city=Bukhara" className="hover:text-white transition-colors">Bukhara</Link></li>
              <li><Link to="/search?city=Khiva" className="hover:text-white transition-colors">Khiva</Link></li>
            </ul>
          </div>

          {/* For Landlords */}
          <div>
            <h3 className="font-semibold mb-5 text-white">For Landlords</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li><Link to="/register" className="hover:text-white transition-colors">List Your Property</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold mb-5 text-white">Company</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-700/50 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} Kvartirant. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <Link to="/about" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/about" className="hover:text-white transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}