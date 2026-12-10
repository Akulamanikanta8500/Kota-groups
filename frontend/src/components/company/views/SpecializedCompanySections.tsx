import React, { useState } from 'react';
import { SubCompanyConfig } from '../../../types';
import { useApp } from '../../../context/AppContext';
import {
  Film,
  Ticket,
  Truck,
  Search,
  Package,
  Globe,
  Scissors,
  Gem,
  UtensilsCrossed,
  Hammer,
  Compass,
  ShieldAlert,
  HardHat,
  GraduationCap,
  Activity,
  Landmark,
  CheckCircle,
  Clock,
  Calendar,
  Send,
  Eye,
  Building,
  UserCheck
} from 'lucide-react';

interface SectionProps {
  company: SubCompanyConfig;
}

/* =========================================================================
   1. KOTA MOVIE CREATIONS: Movies & Tickets
   ========================================================================= */
export const KotaMovieCreationsSection: React.FC<{ company: SubCompanyConfig; activeTab: 'tickets' | 'movies' }> = ({
  company,
  activeTab
}) => {
  const [selectedMovie, setSelectedMovie] = useState<string>('all');
  const [ticketSuccess, setTicketSuccess] = useState<string | null>(null);

  const movies = [
    {
      id: 'm1',
      title: 'Bharat Rising: The Untapped Horizon',
      genre: 'Social Drama / Biography',
      language: 'Hindi / Kannada / Telugu / Tamil',
      duration: '2h 35m',
      rating: 'U/A',
      releaseDate: 'In Theatres Now',
      poster: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&h=800&fit=crop',
      synopsis: 'An inspiring chronicle of youth resilience, rural innovation, and grassroots economic renaissance led by common citizens.',
      trailerUrl: 'https://www.youtube.com',
      shows: [
        { theatre: 'Kota Grand Cineplex, Screen 1', time: '10:30 AM', price: '₹180', category: 'Executive' },
        { theatre: 'Kota Grand Cineplex, Screen 1', time: '02:15 PM', price: '₹220', category: 'VIP Balcony' },
        { theatre: 'City Pride Multiplex, Screen 3', time: '06:45 PM', price: '₹250', category: 'Premium Recliner' },
        { theatre: 'City Pride Multiplex, Screen 3', time: '09:30 PM', price: '₹180', category: 'Executive' }
      ]
    },
    {
      id: 'm2',
      title: 'Seeds of Golden Dawn',
      genre: 'Historical Epic & Community Chronicle',
      language: 'Kannada / Hindi',
      duration: '2h 18m',
      rating: 'U',
      releaseDate: 'Releasing Next Month',
      poster: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&h=800&fit=crop',
      synopsis: 'A grand narrative tracing traditional weavers, artisans, and farmers forging a self-reliant future across generations.',
      trailerUrl: 'https://www.youtube.com',
      shows: [
        { theatre: 'National Theatre, Heritage Hall', time: '11:00 AM', price: '₹150', category: 'Standard' },
        { theatre: 'National Theatre, Heritage Hall', time: '04:00 PM', price: '₹200', category: 'Balcony' }
      ]
    }
  ];

  if (activeTab === 'movies') {
    return (
      <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
            Cinema Showcase
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title mt-2">
            Kota Movie Creations Gallery
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto mt-1">
            Producing stories that awaken the spirit, celebrate culture, and elevate human dignity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {movies.map((m) => (
            <div key={m.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col sm:flex-row">
              <div className="sm:w-48 h-64 sm:h-auto overflow-hidden bg-slate-900 shrink-0">
                <img src={m.poster} alt={m.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-purple-700 font-semibold mb-1">
                    <span>{m.genre}</span>
                    <span>·</span>
                    <span>{m.rating}</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 font-serif-title">{m.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">Languages: {m.language} | {m.duration}</p>
                  <p className="text-xs text-slate-600 mt-3 leading-relaxed">{m.synopsis}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded">
                    {m.releaseDate}
                  </span>
                  <a
                    href={m.trailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-purple-700 hover:text-purple-900 flex items-center gap-1"
                  >
                    <span>Watch Official Trailer</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
          Box Office & Shows
        </span>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title mt-2">
          Movie Ticket Information & Show Timings
        </h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto mt-1">
          Explore current and upcoming schedules across authorized theatres.
        </p>
      </div>

      {ticketSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{ticketSuccess}</span>
        </div>
      )}

      <div className="space-y-6">
        {movies.map((movie) => (
          <div key={movie.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="bg-slate-900 text-white p-4 sm:px-6 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">{movie.title}</h3>
                <p className="text-xs text-slate-400">{movie.language} · {movie.duration} · {movie.releaseDate}</p>
              </div>
              <Ticket className="w-6 h-6 text-purple-400" />
            </div>

            <div className="p-4 sm:p-6 divide-y divide-slate-100">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                Available Shows & Theatres:
              </div>
              {movie.shows.map((show, idx) => (
                <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-900 text-sm block">{show.theatre}</span>
                    <span className="text-slate-500 font-mono text-[11px]">Seat Category: {show.category}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="px-2.5 py-1 bg-purple-50 text-purple-700 font-bold rounded text-xs block">
                        {show.time}
                      </span>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">{show.price} / ticket</span>
                    </div>
                    <button
                      onClick={() => setTicketSuccess(`Enquiry logged for ${movie.title} at ${show.theatre} (${show.time}). Official booking counter coordination initiated.`)}
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg transition"
                    >
                      Book Ticket
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* =========================================================================
   2. KOTA COURIER SERVICE: Tracking & Booking
   ========================================================================= */
export const KotaCourierSection: React.FC<{ company: SubCompanyConfig; activeTab: 'track' | 'book' | 'branches' }> = ({
  company,
  activeTab
}) => {
  const [trackNumber, setTrackNumber] = useState('KOTA-EXP-78921');
  const [trackingResult, setTrackingResult] = useState<{
    found: boolean;
    number: string;
    sender: string;
    destination: string;
    status: string;
    timeline: { status: string; date: string; location: string }[];
  } | null>({
    found: true,
    number: 'KOTA-EXP-78921',
    sender: 'KOTA GROUP HQ, Karnataka',
    destination: 'Mysuru Delivery Hub, Karnataka',
    status: 'In Transit',
    timeline: [
      { status: 'Booking Confirmed', date: '2026-10-30 09:30 AM', location: 'Bengaluru Central Hub' },
      { status: 'Picked Up', date: '2026-10-30 01:15 PM', location: 'Bengaluru Logistics Yard' },
      { status: 'In Transit', date: '2026-10-31 06:40 AM', location: 'Mandya Inter-District Transit' }
    ]
  });

  // Booking Form State
  const [senderName, setSenderName] = useState('');
  const [senderMobile, setSenderMobile] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverAddress, setReceiverAddress] = useState('');
  const [parcelType, setParcelType] = useState('Standard Documents');
  const [approxWeight, setApproxWeight] = useState('0.5 kg');
  const [bookingConfirmation, setBookingConfirmation] = useState<string | null>(null);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackNumber.trim()) return;
    setTrackingResult({
      found: true,
      number: trackNumber.trim().toUpperCase(),
      sender: 'Authorized Kota Courier Consignor',
      destination: 'Designated Delivery Centre',
      status: 'In Transit',
      timeline: [
        { status: 'Booking Confirmed', date: '2026-10-30 10:00 AM', location: 'Source Logistics Center' },
        { status: 'Picked Up', date: '2026-10-30 03:00 PM', location: 'Sorting Hub' },
        { status: 'In Transit', date: '2026-10-31 08:30 AM', location: 'Regional Expressway Fleet' }
      ]
    });
  };

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = `BK-${Math.floor(100000 + Math.random() * 900000)}`;
    setBookingConfirmation(ref);
  };

  if (activeTab === 'track') {
    return (
      <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            Real-Time Logistics
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title mt-2">
            Shipment Tracking Portal
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto mt-1">
            Enter your consignment or parcel booking tracking number to view verified status.
          </p>
        </div>

        {/* Tracking Input Bar */}
        <form onSubmit={handleTrack} className="bg-white p-3 rounded-2xl border border-slate-300 shadow-sm flex items-center gap-2 mb-8">
          <Search className="w-5 h-5 text-slate-400 ml-2" />
          <input
            type="text"
            value={trackNumber}
            onChange={(e) => setTrackNumber(e.target.value)}
            placeholder="e.g. KOTA-EXP-78921"
            className="flex-1 text-xs sm:text-sm py-2 px-2 focus:outline-hidden font-mono uppercase"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition"
          >
            Track Parcel
          </button>
        </form>

        {trackingResult && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-6 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] text-blue-300 uppercase tracking-widest block font-mono">
                  Consignment Waybill
                </span>
                <h3 className="text-xl font-mono font-bold">{trackingResult.number}</h3>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold uppercase tracking-wide">
                Status: {trackingResult.status}
              </div>
            </div>

            <div className="p-6 divide-y divide-slate-100">
              <div className="grid grid-cols-2 gap-4 pb-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Origin Sender:</span>
                  <span className="font-semibold text-slate-800">{trackingResult.sender}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Destination:</span>
                  <span className="font-semibold text-slate-800">{trackingResult.destination}</span>
                </div>
              </div>

              <div className="pt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
                  Tracking History & Transit Milestones
                </h4>
                <div className="space-y-4">
                  {trackingResult.timeline.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-3 text-xs">
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                        <CheckCircle className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{step.status}</span>
                          <span className="text-slate-400 font-mono text-[11px]">{step.date}</span>
                        </div>
                        <p className="text-slate-500">{step.location}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
          Doorstep Pickup & Booking
        </span>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title mt-2">
          Courier Booking Enquiry Form
        </h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto mt-1">
          Schedule parcel pickup or delivery with verified rates and immediate reference generation.
        </p>
      </div>

      {bookingConfirmation ? (
        <div className="bg-white rounded-2xl border-2 border-emerald-500 p-8 text-center shadow-md">
          <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
          <h3 className="text-xl font-bold text-slate-900 font-serif-title">
            Courier Booking Request Registered!
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            Your booking reference code is:
          </p>
          <div className="font-mono text-2xl font-bold text-blue-700 my-3">{bookingConfirmation}</div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Our nearest delivery fleet will contact {senderMobile} to arrange parcel pickup.
          </p>
          <button
            onClick={() => setBookingConfirmation(null)}
            className="mt-6 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg"
          >
            New Booking Enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleBook} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sender Full Name *</label>
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Sender Name"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sender Mobile *</label>
              <input
                type="tel"
                required
                value={senderMobile}
                onChange={(e) => setSenderMobile(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Receiver Full Name *</label>
              <input
                type="text"
                required
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                placeholder="Receiver Name"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Parcel Category</label>
              <select
                value={parcelType}
                onChange={(e) => setParcelType(e.target.value)}
                className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg"
              >
                <option>Standard Documents</option>
                <option>Small Commercial Parcel (&lt; 2kg)</option>
                <option>Bulk Cargo (&gt; 5kg)</option>
                <option>Express Door-to-Door Delivery</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Complete Delivery Address *</label>
            <textarea
              required
              rows={2}
              value={receiverAddress}
              onChange={(e) => setReceiverAddress(e.target.value)}
              placeholder="Destination street, district, state and pincode"
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition"
          >
            Submit Courier Booking & Generate Reference ID
          </button>
        </form>
      )}
    </div>
  );
};

/* =========================================================================
   4. VICTORIA GLOBAL EDUCATIONAL SOCIETY: Student Assistance Application
   ========================================================================= */
export const VictoriaGlobalEducationSection: React.FC<{ company: SubCompanyConfig }> = ({ company }) => {
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [mobile, setMobile] = useState('');
  const [stateName, setStateName] = useState('Karnataka');
  const [institution, setInstitution] = useState('');
  const [currentClass, setCurrentClass] = useState('10th Standard / Matric');
  const [assistanceRef, setAssistanceRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAssistanceRef(`VGES-STU-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-3 py-1 rounded-full">
          Educational Empowerment
        </span>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title mt-2">
          Student Educational Assistance Application
        </h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto mt-1">
          Providing free textbooks, uniforms, exam fees, and scholarship assistance to economically disadvantaged students.
        </p>
      </div>

      {assistanceRef ? (
        <div className="bg-white rounded-2xl border-2 border-emerald-500 p-8 text-center shadow-md">
          <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
          <h3 className="text-xl font-bold text-slate-900 font-serif-title">
            Student Assistance Request Submitted
          </h3>
          <p className="text-xs text-slate-600 mt-1">Reference Tracking Number:</p>
          <div className="font-mono text-2xl font-bold text-blue-700 my-2">{assistanceRef}</div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            The Victoria Global Educational Society trustee board will verify school credentials and coordinate scholarship support.
          </p>
          <button
            onClick={() => setAssistanceRef(null)}
            className="mt-6 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg"
          >
            Submit Another Student Request
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Student Full Name *</label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Student Name"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Parent / Guardian Name *</label>
              <input
                type="text"
                required
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="Parent Name"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Mobile Number *</label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">School / College Name *</label>
              <input
                type="text"
                required
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="School Name"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current Class / Course</label>
              <select
                value={currentClass}
                onChange={(e) => setCurrentClass(e.target.value)}
                className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg"
              >
                <option>Primary School (Class 1-5)</option>
                <option>Middle School (Class 6-8)</option>
                <option>High School (Class 9-10)</option>
                <option>Pre-University / 11th & 12th</option>
                <option>Degree / Vocational Diploma</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-xl transition"
          >
            Submit Application for Free Educational Support
          </button>
        </form>
      )}
    </div>
  );
};

/* =========================================================================
   5. KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY: Hospital Care & Research
   ========================================================================= */
export const KotaHealthMedicalSection: React.FC<{
  company: SubCompanyConfig;
  activeTab: 'hospital_care' | 'medical_research';
  onNavigateToRegistration?: () => void;
}> = ({ company, activeTab, onNavigateToRegistration }) => {
  const [patientName, setPatientName] = useState('');
  const [patientMobile, setPatientMobile] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('Male');
  const [department, setDepartment] = useState('General Medicine');
  const [preferredDate, setPreferredDate] = useState('');
  const [consultationSuccess, setConsultationSuccess] = useState<string | null>(null);

  const handleConsultationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setConsultationSuccess(`Health Consultation Request Registered for ${patientName}! Consultation ID: KOTA-MED-${Math.floor(10000 + Math.random() * 90000)}. Our hospital coordinator will contact you at ${patientMobile}.`);
    setPatientName('');
    setPatientMobile('');
    setPatientAge('');
  };

  if (activeTab === 'medical_research') {
    return (
      <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Rural Outreach & Health Science
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title mt-2">
            Medical Camps & Preventive Health Research
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto mt-2">
            Taking modern medical diagnostics, free health check-up camps, and preventive healthcare research directly to rural communities across India.
          </p>
        </div>

        {/* Camp Initiatives Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-2xl mb-4">
              🩺
            </div>
            <h3 className="text-base font-bold text-slate-900">Free Rural Health Camps</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Organizing scheduled medical checkup camps at Gram Panchayat and Mandal Headquarters with free doctor consultations, BP, and diabetes screening.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-700">
              <span>Proposed Rural Camp Outreach</span>
              <span className="text-slate-400">·</span>
              <span>Community Service</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-2xl mb-4">
              👁️
            </div>
            <h3 className="text-base font-bold text-slate-900">Vision Care & Cataract Screening</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Dedicated mobile eye testing units identifying cataract cases and providing free refractive vision screening and spectacles for underprivileged citizens.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-700">
              <span>Rural Cataract Mission</span>
              <span className="text-slate-400">·</span>
              <span>Supported by Trust</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-2xl mb-4">
              🔬
            </div>
            <h3 className="text-base font-bold text-slate-900">Preventive Medicine Research</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Conducting community healthcare research on maternal nutrition, clean drinking water hygiene, and regional wellness statistics to guide public health initiatives.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-700">
              <span>Community Health Awareness</span>
              <span className="text-slate-400">·</span>
              <span>Proposed Initiative</span>
            </div>
          </div>
        </div>

        {/* Volunteer & Partner Action Card */}
        <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-teal-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30">
              <span>🤝 Join Our National Healthcare Movement</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-serif-title">
              Register as a Health Worker, Nurse, or Medical Partner
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Kota Institute of Health and Medical Research Society welcomes doctors, nursing graduates, lab technicians, and healthcare volunteers to partner with us across all Parliamentary and Assembly Constituencies.
            </p>
          </div>
          {onNavigateToRegistration && (
            <button
              onClick={onNavigateToRegistration}
              className="px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition cursor-pointer whitespace-nowrap"
            >
              Open Healthcare Registration Form →
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <div className="text-center mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
          Proposed Healthcare &amp; Medical Outreach
        </span>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title mt-2">
          Planned Health Facilities &amp; Community Care Vision
        </h2>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto mt-2">
          A proposed public welfare healthcare initiative associated with Kota Education and Charitable Trust and Kota Group India. Clinical establishment approvals, medical licences, and hospital operations remain subject to statutory verification before commencement.
        </p>
      </div>

      {consultationSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
          <span>✅</span>
          <span>{consultationSuccess}</span>
        </div>
      )}

      {/* Planned Healthcare Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-lg mb-3">
            🏥
          </div>
          <h4 className="text-sm font-bold text-slate-900">Proposed General OPD</h4>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            Planned community consultation services across general health and preventive wellness, subject to clinical approvals.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-lg mb-3">
            🛏️
          </div>
          <h4 className="text-sm font-bold text-slate-900">Planned Patient Support</h4>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            Proposed rural ward and patient recovery infrastructure under development, subject to statutory clearances.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-lg mb-3">
            🩺
          </div>
          <h4 className="text-sm font-bold text-slate-900">Community Health Guidance</h4>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            Preventive awareness and outreach coordination; for active medical emergencies, please contact local government or licensed emergency hospitals.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg mb-3">
            🧪
          </div>
          <h4 className="text-sm font-bold text-slate-900">Planned Diagnostics Support</h4>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            Proposed basic health screening and laboratory facilities subject to applicable diagnostic and clinical approvals.
          </p>
        </div>
      </div>

      {/* Appointment Booking Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8 max-w-2xl mx-auto">
        <h3 className="text-lg font-bold text-slate-900 font-serif-title mb-1 flex items-center gap-2">
          <span>📅</span>
          <span>Submit a Health Outreach / Consultation Enquiry</span>
        </h3>
        <p className="text-xs text-slate-500 mb-6">
          Submit a general health outreach enquiry below. This portal does not provide emergency medical services.
        </p>

        <form onSubmit={handleConsultationSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Patient Full Name *</label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Full Name"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Contact Number *</label>
              <input
                type="tel"
                required
                value={patientMobile}
                onChange={(e) => setPatientMobile(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
              <input
                type="number"
                value={patientAge}
                onChange={(e) => setPatientAge(e.target.value)}
                placeholder="e.g. 35"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
              <select
                value={patientGender}
                onChange={(e) => setPatientGender(e.target.value)}
                className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-teal-500"
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Specialty Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-teal-500"
              >
                <option>General Medicine</option>
                <option>Pediatrics & Child Care</option>
                <option>Orthopedics & Joint Care</option>
                <option>Gynecology & Women Health</option>
                <option>Cardiology & Hypertension</option>
                <option>Eye Care & Ophthalmology</option>
                <option>Diagnostic Lab Checkup</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Consultation Date</label>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
          >
            Confirm Consultation Request
          </button>
        </form>
      </div>
    </div>
  );
};
