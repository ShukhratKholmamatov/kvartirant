import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

const faqs: FaqItem[] = [
  // Booking
  {
    category: 'Booking',
    question: 'How do I book a property on Kvartirant?',
    answer: 'Search for properties by city and dates, choose a property you like, and click "Book Now". Fill in your check-in and check-out dates, number of guests, and submit your booking request. The landlord will review and confirm your booking.',
  },
  {
    category: 'Booking',
    question: 'How long does it take for a booking to be confirmed?',
    answer: 'Most landlords respond to booking requests within 24 hours. You will receive an email notification once your booking is confirmed or if additional information is needed.',
  },
  {
    category: 'Booking',
    question: 'Can I book for someone else?',
    answer: 'Yes, you can make a booking on behalf of another person. Just make sure to provide their details in the booking notes so the landlord knows who to expect.',
  },
  // Cancellations
  {
    category: 'Cancellations',
    question: 'What is the cancellation policy?',
    answer: 'Each property has its own cancellation policy set by the landlord. You can find it on the property page before booking. Policies include: Flexible (free cancellation up to 24 hours before check-in), Moderate (free cancellation up to 5 days before), and Strict (no refund after booking).',
  },
  {
    category: 'Cancellations',
    question: 'How do I cancel a booking?',
    answer: 'Go to "My Bookings" in your dashboard, find the booking you want to cancel, and click the "Cancel Booking" button. If your booking is still in PENDING status, you can cancel it at any time. For confirmed bookings, the cancellation policy applies.',
  },
  // Listing
  {
    category: 'Listing a Property',
    question: 'How do I list my property on Kvartirant?',
    answer: 'Register as a landlord, go to your dashboard, and click "Add Property". Fill in the details including description, photos, pricing, and amenities. Submit your listing for review. Our team will approve it within 1-3 business days.',
  },
  {
    category: 'Listing a Property',
    question: 'Is it free to list a property?',
    answer: 'Yes, listing your property on Kvartirant is completely free. We charge a small service fee only on completed bookings.',
  },
  {
    category: 'Listing a Property',
    question: 'What happens after I submit my listing?',
    answer: 'Our moderation team reviews every listing to ensure it meets our quality standards. This usually takes 1-3 business days. You will be notified by email once your listing is approved or if changes are needed.',
  },
  {
    category: 'Listing a Property',
    question: 'How many photos should I upload?',
    answer: 'We recommend uploading at least 5 high-quality photos showing different rooms and angles. Properties with more photos tend to get more bookings. Include photos of the bedroom, bathroom, kitchen, living area, and any special features.',
  },
  // Payments
  {
    category: 'Payments',
    question: 'What payment methods are accepted?',
    answer: 'Payment arrangements are made directly between guests and landlords. Common payment methods include bank transfer, cash upon check-in, and mobile payment systems like Click and Payme.',
  },
  {
    category: 'Payments',
    question: 'When do I pay for my booking?',
    answer: 'Payment terms depend on the landlord. Some require payment upon booking confirmation, while others accept payment at check-in. The payment terms are specified on each property listing.',
  },
  // Account
  {
    category: 'Account',
    question: 'How do I create an account?',
    answer: 'Click "Sign Up" and fill in your details. Choose whether you want to register as a guest or a landlord. You will receive a verification email to activate your account.',
  },
  {
    category: 'Account',
    question: 'Can I be both a guest and a landlord?',
    answer: 'Currently, each account has a single role (guest or landlord). If you need both, please contact our support team and we can assist you.',
  },
  {
    category: 'Account',
    question: 'How do I delete my account?',
    answer: 'Please contact our support team at support@kvartirant.uz with your account deletion request. Note that you must not have any active bookings before requesting deletion.',
  },
];

const categories = Array.from(new Set(faqs.map((f) => f.category)));

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filtered = activeCategory === 'all' ? faqs : faqs.filter((f) => f.category === activeCategory);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <HelpCircle className="h-7 w-7 text-primary" />
        </div>
        <h1 className="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Find answers to common questions about using Kvartirant. Can't find what you are looking for?{' '}
          <Link to="/contact" className="text-primary hover:underline">Contact us</Link>.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        <button
          onClick={() => { setActiveCategory('all'); setOpenIndex(null); }}
          className={cn(
            'px-4 py-2 rounded-full text-sm font-medium transition-colors',
            activeCategory === 'all'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          )}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => { setActiveCategory(cat); setOpenIndex(null); }}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-colors',
              activeCategory === cat
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Accordion */}
      <div className="space-y-3">
        {filtered.map((faq, index) => (
          <div key={index} className="bg-white rounded-xl border border-border overflow-hidden">
            <button
              onClick={() => toggle(index)}
              className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
            >
              <span className="font-medium pr-4">{faq.question}</span>
              <ChevronDown
                className={cn(
                  'h-5 w-5 text-muted-foreground flex-shrink-0 transition-transform',
                  openIndex === index && 'rotate-180'
                )}
              />
            </button>
            {openIndex === index && (
              <div className="px-5 pb-5 text-muted-foreground text-sm leading-relaxed border-t border-border pt-4">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Still have questions */}
      <div className="mt-12 bg-primary/5 rounded-xl p-8 text-center">
        <h3 className="text-lg font-semibold mb-2">Still have questions?</h3>
        <p className="text-muted-foreground text-sm mb-4">
          Our support team is ready to help you with anything.
        </p>
        <Link
          to="/contact"
          className="inline-block px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm"
        >
          Contact Support
        </Link>
      </div>
    </div>
  );
}
