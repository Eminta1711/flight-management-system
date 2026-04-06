import React, { useState } from 'react';
import type { PageType } from '../App';

interface SupportPageProps {
  onNavigate: (page: PageType, data?: any) => void;
}

const MANUAL_SECTIONS = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    content: `This section explains how to search for flights, create an account, and make a booking.\n\n- Use the search box on the homepage to choose origin, destination and date.\n- Select seats, add food and hotel options during checkout.`,
  },
  {
    id: 'account',
    title: 'Account & Profile',
    content: `Manage your profile, view past bookings and update contact information.\n\n- Click Profile in the header to edit user details.\n- My Bookings shows recent bookings.`,
  },
  {
    id: 'payments',
    title: 'Payments & Tickets',
    content: `How payments work, accepted payment methods and how to retrieve tickets after successful payment.\n\n- Payment page supports card payments.\n- Tickets are accessible in the Ticket page after payment success.`,
  },
  {
    id: 'admin-guide',
    title: 'Admin Guide (for admins only)',
    content: `Admin Dashboard overview: manage flights, passengers, bookings, hotels and food.`,
  },
];

const FAQ = [
  { q: 'How do I change my booking?', a: 'Contact support with your booking reference and we will assist with changes.' },
  { q: 'What is the refund policy?', a: 'Refunds depend on fare rules; contact support with details.' },
  { q: 'Can I change seats after booking?', a: 'Yes — use the admin interface or contact support to request seat changes.' },
  { q: 'How do I upload documents?', a: 'Use the upload endpoints in the profile or admin pages as needed.' },
];

export function SupportPage({ onNavigate }: SupportPageProps) {
  const [openSection, setOpenSection] = useState<string | null>(MANUAL_SECTIONS[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-soft-grey">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <button onClick={() => onNavigate('flight-search')} className="text-gray-700 hover:text-primary">Back</button>
              <h2 className="text-lg font-semibold ml-3">Support & Manual</h2>
            </div>
            <div />
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main manual */}
        <div className="lg:col-span-2 space-y-4">
          {MANUAL_SECTIONS.map(section => (
            <div key={section.id} className="bg-white rounded-xl shadow p-4">
              <button
                className="w-full text-left flex justify-between items-center"
                onClick={() => setOpenSection(openSection === section.id ? null : section.id)}
              >
                <span className="font-semibold">{section.title}</span>
                <span className="text-gray-500">{openSection === section.id ? '−' : '+'}</span>
              </button>
              {openSection === section.id && (
                <div className="mt-3 text-sm whitespace-pre-line text-gray-700">{section.content}</div>
              )}
            </div>
          ))}

          {/* Contact details at bottom */}
          <div className="bg-white rounded-xl shadow p-4">
            <h3 className="font-semibold mb-2">Contact & Support</h3>
            <div className="text-sm text-gray-700">Phone: +1 (555) 123-4567</div>
            <div className="text-sm text-gray-700">Email: support@skylux.example</div>
            <div className="text-sm text-gray-700 mt-2">Address: 123 SkyLux Ave, Aviation City</div>
          </div>
        </div>

        {/* Sidebar FAQs */}
        <aside className="sticky top-8">
          <div className="bg-white rounded-xl shadow p-4 mb-4">
            <h4 className="font-semibold mb-3">Frequently Asked Questions</h4>
            <div className="space-y-2">
              {FAQ.map((f, i) => (
                <div key={i}>
                  <button className="w-full text-left flex justify-between" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                    <span className="font-medium">{f.q}</span>
                    <span className="text-gray-500">{openFaq === i ? '−' : '+'}</span>
                  </button>
                  {openFaq === i && <div className="mt-2 text-sm text-gray-700">{f.a}</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-4">
            <h5 className="font-semibold mb-2">Need more help?</h5>
            <div className="text-sm text-gray-700 mb-3">Email us at support@skylux.example or call +1 (555) 123-4567</div>
            <button onClick={() => window.location.href = 'mailto:support@skylux.example'} className="w-full py-2 rounded bg-blue-600 text-white">Email Support</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
