import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';

export default function Services() {
  const location = useLocation();
  const preselectedService = (location.state as { service?: string } | null)?.service ?? '';
  const [selectedService, setSelectedService] = useState('');
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    email: '',
    phone: '',
    preference: 'Email',
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  // YOUR EMAIL - Bookings come here
  const BUSINESS_EMAIL = "rahim.5123.rk@gmail.com";

  // Our pricing promise — the guarantees behind every quote
  const promises = [
    { title: 'No Call-Out Fee', text: 'You only ever pay for the work that\'s actually carried out.' },
    { title: 'No VAT Added', text: 'The price you\'re quoted is the price you pay — nothing on top.' },
    { title: 'No Diagnosis Fee', text: 'Fault-finding is built into your repair price, not billed separately.' },
    { title: 'Same-Day Service', text: 'Book before 12pm and we aim to be with you the same day.' },
  ];

  // Grouped pricing tables (Service / Price / Description)
  const pricingCategories = [
    {
      title: 'Boiler Repairs',
      note: 'All prices are final — no VAT, and never a call-out charge.',
      rows: [
        { name: 'Same-Day Repair', price: '£99', description: 'No call-out and no separate diagnosis fee. Most faults are fixed on the first visit; parts are only charged if a replacement is genuinely needed.' },
        { name: 'Weekend Repair (Sat & Sun)', price: '£110', description: 'Exactly the same no-fee fixed-price repair, available right across the weekend when a breakdown can\'t wait until Monday.' },
        { name: 'Boiler Repair (Hourly)', price: '£60 first hour, then £35 per ½ hour', description: 'For longer jobs, time is capped at 2½ hours — so a tricky repair never runs away with your bill.' },
      ],
    },
    {
      title: 'Boiler Servicing',
      note: 'All prices are final — no VAT charged.',
      rows: [
        { name: 'Standard Boiler Service', price: '£60', description: 'A thorough annual service covering flue readings, gas-pressure and combustion checks, controls and safety devices, with a full report.' },
        { name: 'Full Boiler Service', price: '£110 + seal kit', description: 'Everything in the standard service plus a deep clean of the heat cell, an expansion vessel recharge and fresh gaskets — recommended every 5 years.' },
        { name: 'Service & Repair (within 1 hr)', price: '£110', description: 'Having a repair done during the service saves you £30 against booking them apart; any parts are charged separately.' },
      ],
    },
    {
      title: 'Landlord Gas Safety Inspections (CP12)',
      note: 'All prices are final — no VAT charged.',
      rows: [
        { name: 'Gas Safety Certificate — 1 Appliance', price: '£50', description: 'Paperless CP12 certificate, emailed to you the same day, with a free yearly renewal reminder.' },
        { name: 'Gas Safety Certificate — 2 Appliances', price: '£55', description: 'Paperless CP12 covering two appliances, emailed the same day, with a free yearly reminder.' },
        { name: 'Gas Safety Certificate — 3 Appliances', price: '£60', description: 'Paperless CP12 covering three appliances, emailed the same day, with a free yearly reminder.' },
        { name: 'Add a Boiler Service', price: '£50', description: 'Bolt an annual boiler service onto your gas safety inspection in the same visit and save £10.' },
      ],
    },
    {
      title: 'Installations & Heating Upgrades',
      note: 'Every installation comes with a fixed written quote and no obligation.',
      rows: [
        { name: 'New Boiler Installation', price: 'Free Quote', description: 'Modern, high-efficiency A-rated boilers supplied and fitted to suit your home and your budget.' },
        { name: 'Power Flush & System Clean', price: 'From £200', description: 'Clears sludge and debris from radiators and pipework for even heat, quieter running and lower bills.' },
        { name: 'Thermostat Installation', price: 'From £80', description: 'Smart or standard thermostats supplied and fitted, including Hive, Nest and Tado.' },
        { name: 'Radiator Installation', price: 'Free Quote', description: 'Straight radiator swaps or brand-new additions to your heating system, neatly fitted and tested.' },
        { name: 'Cooker / Hob Installation', price: 'Free Quote', description: 'Gas Safe certified installation of gas cookers and hobs — new fits and like-for-like replacements.' },
      ],
    },
  ];

  const selectAndScroll = (serviceLabel: string) => {
    setSelectedService(serviceLabel);
    setStatus('idle');
    const formEl = document.getElementById('booking-form');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
  };

  // Handle pre-selection passed via router state from Home page
  useEffect(() => {
    if (preselectedService) {
      setSelectedService(preselectedService);
      setTimeout(() => {
        document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [preselectedService]);

  const handleDetailChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setCustomerDetails({
      ...customerDetails,
      [e.target.name]: e.target.value,
    });
  };

  // --- FORM SUBMIT LOGIC ---
  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    setStatus('sending');

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${BUSINESS_EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `New Booking Request: ${selectedService}`,
          _replyto: customerDetails.email, // Allows you to hit "Reply" to email the customer
          _template: "table",
          _captcha: "false",

          // Data
          Service: selectedService,
          Customer_Name: customerDetails.name,
          Phone: customerDetails.phone,
          Email: customerDetails.email,
          Preferred_Contact: customerDetails.preference,
        }),
      });

      if (!response.ok) throw new Error('Network response was not ok');
      setStatus('success');
    } catch (error) {
      console.error('Failed to send booking:', error);
      setStatus('error');
    }
  };

  const renderFormContent = () => {
    switch (status) {
      case 'success':
        return (
          <div className="text-center p-8 bg-green-50 text-green-800 rounded-xl border border-green-200">
            <h3 className="text-2xl font-bold mb-2">Request Received!</h3>
            <p className="mb-6">Thank you, <strong>{customerDetails.name}</strong>. We have received your request for <strong>{selectedService}</strong>.</p>
            <p className="text-sm">We will contact you via <strong>{customerDetails.preference}</strong> shortly to confirm a time.</p>
            <button
              onClick={() => { setStatus('idle'); setSelectedService(''); setCustomerDetails({name: '', email: '', phone: '', preference: 'Email'}) }}
              className="mt-6 bg-blue-800 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-800 transition-colors"
            >
              Make Another Request
            </button>
          </div>
        );
      case 'error':
        return (
           <div className="text-center p-8 bg-red-50 text-red-800 rounded-xl border border-red-200">
            <h3 className="text-xl font-bold mb-2">Something Went Wrong</h3>
            <p className="mb-6">We couldn't process your request automatically.</p>
            <a href="tel:07480561846" className="block w-full bg-red-700 text-white font-bold py-3 px-6 rounded-lg hover:bg-red-700 mb-4">
              Call 07480 561 846 Instead
            </a>
            <button onClick={() => setStatus('idle')} className="text-blue-800 font-bold underline">
              Try Again
            </button>
          </div>
        );
      default:
        return (
          <form onSubmit={handleBooking} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2">Selected Service</label>
              <input type="text" value={selectedService || 'Please select a service above'} readOnly className="w-full p-4 bg-gray-100 border-2 border-gray-200 rounded-xl font-medium text-gray-600 outline-none" />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-gray-700 font-bold mb-2">Your Name</label>
                <input type="text" id="name" name="name" value={customerDetails.name} onChange={handleDetailChange} required className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-800 outline-none transition-colors" disabled={!selectedService} />
              </div>
              <div>
                <label htmlFor="phone" className="block text-gray-700 font-bold mb-2">Phone Number</label>
                <input type="tel" id="phone" name="phone" value={customerDetails.phone} onChange={handleDetailChange} required className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-800 outline-none transition-colors" disabled={!selectedService} />
              </div>
            </div>

             <div>
              <label htmlFor="email" className="block text-gray-700 font-bold mb-2">Email Address</label>
              <input type="email" id="email" name="email" value={customerDetails.email} onChange={handleDetailChange} required className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-800 outline-none transition-colors" disabled={!selectedService} />
            </div>

            <div>
              <label htmlFor="preference" className="block text-gray-700 font-bold mb-2">Preferred Contact Method</label>
              <select id="preference" name="preference" value={customerDetails.preference} onChange={handleDetailChange} required className="w-full p-4 border-2 border-gray-200 rounded-xl bg-white focus:border-blue-800 outline-none transition-colors" disabled={!selectedService}>
                <option>Email</option>
                <option>Phone Call</option>
                <option>Text Message</option>
              </select>
            </div>

            <button type="submit" disabled={!selectedService || status === 'sending'} className="w-full bg-red-700 text-white font-bold py-4 px-6 rounded-xl hover:bg-red-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed shadow-lg mt-4 text-lg">
              {status === 'sending' ? 'Sending Request...' : 'Request Callback'}
            </button>

            {!selectedService && <p className="text-center text-red-500 font-medium mt-2">Please select a service from the tables above first.</p>}
          </form>
        );
    }
  };

  return (
    <div className="bg-gray-50 animate-fadeIn min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-24">

        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-blue-800">Our Prices</h1>
          <p className="mt-4 text-xl text-gray-600 max-w-2xl mx-auto">Clear, fixed pricing across Worcester and Worcestershire. Tap any service to request a booking.</p>
        </div>

        {/* Pricing promise band */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {promises.map((p) => (
            <div key={p.title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
              <div className="mx-auto mb-3 w-10 h-10 rounded-full bg-blue-800 flex items-center justify-center">
                <Check className="w-5 h-5 text-white" strokeWidth={3} />
              </div>
              <div className="text-blue-800 font-extrabold text-lg mb-1">{p.title}</div>
              <p className="text-gray-600 text-sm leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>

        {/* Grouped pricing tables */}
        <div className="max-w-5xl mx-auto">
          {pricingCategories.map((cat) => (
            <section key={cat.title} className="mb-12 bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
              <h2 className="text-2xl font-bold text-white bg-blue-800 px-6 py-4">{cat.title}</h2>

              {/* Column headers (desktop only) */}
              <div className="hidden md:grid grid-cols-[1.5fr_1fr_1.8fr_auto] gap-4 px-6 py-3 text-xs font-bold uppercase tracking-wide text-gray-400 border-b border-gray-100">
                <span>Service</span>
                <span>Price</span>
                <span>Description</span>
                <span className="sr-only">Book</span>
              </div>

              <div className="divide-y divide-gray-100">
                {cat.rows.map((row) => (
                  <div key={row.name} className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1.8fr_auto] gap-2 md:gap-4 px-6 py-5 md:items-center hover:bg-blue-50/40 transition-colors">
                    <span className="font-bold text-gray-800">{row.name}</span>
                    <span className="text-lg md:text-xl font-extrabold text-blue-800">{row.price}</span>
                    <span className="text-gray-600 text-sm leading-relaxed">{row.description}</span>
                    <button
                      onClick={() => selectAndScroll(`${row.name} (${row.price})`)}
                      className="mt-2 md:mt-0 justify-self-start md:justify-self-end whitespace-nowrap bg-gray-100 text-blue-800 font-bold py-2 px-5 rounded-lg hover:bg-blue-800 hover:text-white transition-colors border-2 border-blue-800 text-sm"
                    >
                      Book
                    </button>
                  </div>
                ))}
              </div>

              <p className="text-center text-sm text-gray-500 px-6 py-4 bg-gray-50 border-t border-gray-100">{cat.note}</p>
            </section>
          ))}
        </div>

        <div id="booking-form" className="max-w-3xl mx-auto bg-white p-8 md:p-12 rounded-3xl shadow-2xl border border-gray-100 mt-16">
          <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-8">
            Complete Your Request
          </h2>
          {renderFormContent()}
        </div>

      </div>
    </div>
  );
}
