import { Link } from 'react-router-dom';
import { Building, Users, Shield, MapPin, CheckCircle, Globe } from 'lucide-react';

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-white to-accent/5 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            About <span className="text-primary">Kvartirant</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Uzbekistan's trusted platform for finding and booking quality accommodation.
            Whether you need a place for a night, a week, or a month — we connect guests
            with verified landlords across the country.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
            <p className="text-muted-foreground mb-4">
              Kvartirant was founded with a simple goal: make it easy and safe to find
              short-term and long-term accommodation anywhere in Uzbekistan. We believe
              that everyone deserves access to comfortable, affordable housing — whether
              they are traveling for business, tourism, or relocation.
            </p>
            <p className="text-muted-foreground">
              We empower property owners to list their spaces and earn income, while
              giving guests a transparent, review-driven marketplace to find the perfect
              stay. Our team manually reviews every listing to ensure quality and safety.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-primary/5 rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-primary mb-1">1000+</div>
              <div className="text-sm text-muted-foreground">Properties Listed</div>
            </div>
            <div className="bg-primary/5 rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-primary mb-1">50+</div>
              <div className="text-sm text-muted-foreground">Cities Covered</div>
            </div>
            <div className="bg-primary/5 rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-primary mb-1">5000+</div>
              <div className="text-sm text-muted-foreground">Happy Guests</div>
            </div>
            <div className="bg-primary/5 rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-primary mb-1">4.8</div>
              <div className="text-sm text-muted-foreground">Average Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* For Guests */}
            <div>
              <h3 className="text-xl font-semibold mb-6 text-primary">For Guests</h3>
              <div className="space-y-6">
                {[
                  { step: '1', title: 'Search', desc: 'Browse properties by city, price, type, and amenities.' },
                  { step: '2', title: 'Book', desc: 'Choose your dates and submit a booking request to the landlord.' },
                  { step: '3', title: 'Stay', desc: 'Once confirmed, check in and enjoy your stay.' },
                  { step: '4', title: 'Review', desc: 'After your stay, leave a review to help future guests.' },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-semibold">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* For Landlords */}
            <div>
              <h3 className="text-xl font-semibold mb-6 text-primary">For Landlords</h3>
              <div className="space-y-6">
                {[
                  { step: '1', title: 'Register', desc: 'Create a landlord account for free in minutes.' },
                  { step: '2', title: 'List Your Property', desc: 'Add photos, descriptions, pricing, and amenities.' },
                  { step: '3', title: 'Get Approved', desc: 'Our team reviews your listing to ensure quality standards.' },
                  { step: '4', title: 'Start Earning', desc: 'Accept bookings and earn income from your property.' },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-semibold">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Shield, title: 'Trust & Safety', desc: 'Every property is manually reviewed. We verify landlords and moderate reviews to maintain quality.' },
            { icon: Globe, title: 'Local Expertise', desc: 'Built in Uzbekistan, for Uzbekistan. We understand local needs, pricing, and culture.' },
            { icon: Users, title: 'Community First', desc: 'We foster a community of respectful guests and responsive landlords through ratings and reviews.' },
            { icon: CheckCircle, title: 'Transparency', desc: 'No hidden fees. What you see is what you pay. Clear pricing and cancellation policies.' },
            { icon: MapPin, title: 'Nationwide Coverage', desc: 'From Tashkent to Samarkand, Bukhara to Nukus — find accommodation in any city.' },
            { icon: Building, title: 'Quality Standards', desc: 'We set minimum standards for cleanliness, accuracy, and communication for all listings.' },
          ].map((item) => (
            <div key={item.title} className="text-center p-6">
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <item.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
              <p className="text-muted-foreground text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary text-primary-foreground py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-primary-foreground/80 mb-8">
            Join thousands of guests and landlords on Kvartirant today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/search"
              className="px-8 py-3 bg-white text-primary font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              Find a Property
            </Link>
            <Link
              to="/register"
              className="px-8 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
            >
              List Your Property
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
