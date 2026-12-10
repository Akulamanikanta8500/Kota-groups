import React, { useState } from 'react';
import { SubCompanyConfig, TransportCustomerCategory, TransportServiceOption, TransportBookingStatus } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { maskPhoneDisplay } from '../../../utils/privacyMask';
import { GeographicalDropdownBar } from '../../common/GeographicalDropdownBar';
import {
  Car,
  Truck,
  Building2,
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  FileText,
  Search,
  Phone,
  Mail,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  Info,
  DollarSign,
  Users,
  Compass,
  Briefcase,
  AlertCircle,
  Navigation
} from 'lucide-react';

interface Props {
  company: SubCompanyConfig;
  initialTab?: 'services' | 'book' | 'track' | 'fleet' | 'partners';
}

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', name: 'മലയാളം (Malayalam)' },
  { code: 'mr', name: 'मराठी (Marathi)' },
  { code: 'bn', name: 'বাংলা (Bengali)' },
  { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' },
  { code: 'or', name: 'ଓଡ଼ିଆ (Odia)' }
];

const CUSTOMER_CATEGORIES: TransportCustomerCategory[] = [
  'Kota Group Company / Department',
  'Private Company',
  'Business Organization / Commercial Enterprise',
  'Individual Customer',
  'Educational Institution / School / College',
  'NGO / Charitable Trust / Event Organizer',
  'Other Organization'
];

export const KotaTravelAgencyFullSection: React.FC<Props> = ({ company, initialTab = 'services' }) => {
  const {
    transportBookings,
    travelVehicleOwners,
    registeredAgencies,
    submitTransportBooking,
    addTravelVehicleOwner,
    addRegisteredAgency,
    selectedGeography
  } = useApp();

  React.useEffect(() => {
    if (selectedGeography.state) {
      setState(selectedGeography.state);
      if (selectedGeography.parliamentaryConstituency) {
        setDistrict(selectedGeography.parliamentaryConstituency);
      }
      if (selectedGeography.taluka || selectedGeography.assemblyConstituency) {
        setMandalTaluk(selectedGeography.taluka || selectedGeography.assemblyConstituency);
      }
    }
  }, [selectedGeography]);

  const [selectedLang, setSelectedLang] = useState('en');
  const [activeTab, setActiveTab] = useState<'services' | 'book' | 'track' | 'fleet' | 'partners'>(initialTab);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Modal states for existing section 1 & 2
  const [showAgencyModal, setShowAgencyModal] = useState(false);
  const [showVehicleOwnerModal, setShowVehicleOwnerModal] = useState(false);
  const [agencySuccessMsg, setAgencySuccessMsg] = useState<string | null>(null);
  const [vehicleSuccessMsg, setVehicleSuccessMsg] = useState<string | null>(null);

  // Agency Form
  const [agencyName, setAgencyName] = useState('');
  const [agencyContactPerson, setAgencyContactPerson] = useState('');
  const [agencyMobile, setAgencyMobile] = useState('');
  const [agencyState, setAgencyState] = useState('Andhra Pradesh');
  const [agencyDistrict, setAgencyDistrict] = useState('');
  const [agencyCity, setAgencyCity] = useState('');
  const [agencyFleetSize, setAgencyFleetSize] = useState('5');
  const [agencyServices, setAgencyServices] = useState('Corporate Shuttle, Cabs, Outstation');

  // Vehicle Owner Form
  const [ownerName, setOwnerName] = useState('');
  const [ownerMobile, setOwnerMobile] = useState('');
  const [ownerState, setOwnerState] = useState('Andhra Pradesh');
  const [ownerDistrict, setOwnerDistrict] = useState('');
  const [ownerVehicleType, setOwnerVehicleType] = useState('Innova Crysta AC');
  const [ownerVehicleNumber, setOwnerVehicleNumber] = useState('');
  const [ownerCapacity, setOwnerCapacity] = useState('7 Seater');
  const [ownerPermit, setOwnerPermit] = useState('Permit Status Subject to Verification');

  // Third Section: Book Transport For Everyone Form
  const [customerCategory, setCustomerCategory] = useState<TransportCustomerCategory>('Individual Customer');
  const [organizationName, setOrganizationName] = useState('');
  const [contactPersonName, setContactPersonName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [state, setState] = useState('Andhra Pradesh');
  const [district, setDistrict] = useState('Vijayawada (NTR District)');
  const [mandalTaluk, setMandalTaluk] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [gstNumber, setGstNumber] = useState('');

  const [serviceOption, setServiceOption] = useState<TransportServiceOption>('Book a Vehicle');
  const [vehicleCategory, setVehicleCategory] = useState<'Passenger Vehicles' | 'Goods Transportation'>('Passenger Vehicles');
  const [vehicleType, setVehicleType] = useState('Car (Sedan / Hatchback)');
  const [numberOfVehicles, setNumberOfVehicles] = useState<number>(1);
  const [passengersOrLoad, setPassengersOrLoad] = useState('4 Passengers');
  const [pickupLocation, setPickupLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [journeyDate, setJourneyDate] = useState('');
  const [journeyTime, setJourneyTime] = useState('09:00 AM');
  const [tripType, setTripType] = useState<'One-way' | 'Round Trip' | 'Multi-Day Tour' | 'Full Day Rental' | 'Recurring / Regular Contract'>('Round Trip');
  const [duration, setDuration] = useState('1 Day');
  const [recurrence, setRecurrence] = useState<'One-time Requirement' | 'Weekly' | 'Monthly' | 'Recurring / Regular Contract'>('One-time Requirement');
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);

  // Success Confirmation modal / card
  const [generatedRequestId, setGeneratedRequestId] = useState<string | null>(null);

  // Tracking State
  const [trackQuery, setTrackQuery] = useState('');
  const [searchedBooking, setSearchedBooking] = useState<any | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) {
      alert('Please accept the transparent pricing and booking terms.');
      return;
    }

    const reqId = submitTransportBooking({
      customerCategory,
      organizationName: customerCategory === 'Individual Customer' ? undefined : organizationName,
      contactPersonName,
      mobileNumber,
      whatsappNumber,
      emailAddress: emailAddress || undefined,
      state,
      district,
      mandalTaluk: mandalTaluk || district,
      fullAddress,
      gstNumber: gstNumber || undefined,
      serviceOption,
      vehicleCategory,
      vehicleType,
      numberOfVehicles: Number(numberOfVehicles) || 1,
      passengersOrLoad,
      pickupLocation,
      destination,
      journeyDate,
      journeyTime,
      tripType,
      duration,
      recurrence,
      additionalInstructions: additionalInstructions || undefined
    });

    setGeneratedRequestId(reqId);
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    const q = trackQuery.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    if (!q) {
      setSearchedBooking(null);
      return;
    }
    const found = transportBookings.find(
      (b) =>
        b.requestId.toLowerCase() === q ||
        (qDigits.length >= 10 && b.mobileNumber.replace(/\D/g, '') === qDigits)
    );
    setSearchedBooking(found || null);
  };

  const handleRegisterAgency = (e: React.FormEvent) => {
    e.preventDefault();
    const agnId = addRegisteredAgency({
      agencyName,
      contactPerson: agencyContactPerson,
      mobileNumber: agencyMobile,
      state: agencyState,
      district: agencyDistrict,
      city: agencyCity,
      fleetSize: Number(agencyFleetSize) || 1,
      servicesOffered: agencyServices.split(',').map((s) => s.trim()),
      status: 'Verified Partner'
    });
    setAgencySuccessMsg(`Agency Registered Successfully! ID: ${agnId}`);
  };

  const handleRegisterVehicleOwner = (e: React.FormEvent) => {
    e.preventDefault();
    const ownId = addTravelVehicleOwner({
      ownerName,
      mobileNumber: ownerMobile,
      state: ownerState,
      district: ownerDistrict,
      vehicleType: ownerVehicleType,
      vehicleNumber: ownerVehicleNumber,
      seatingOrLoadCapacity: ownerCapacity,
      permitStatus: ownerPermit,
      verificationStatus: 'Verified'
    });
    setVehicleSuccessMsg(`Vehicle Registered Successfully! ID: ${ownId}`);
  };

  const statusProgressSteps: TransportBookingStatus[] = [
    'Request Submitted',
    'Under Review',
    'Vehicle Available',
    'Quotation Sent',
    'Quotation Accepted',
    'Advance Paid',
    'Vehicle Assigned',
    'Trip Started',
    'Service Completed'
  ];

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen">
      {/* Top Language Bar & Notice */}
      <div className="bg-slate-950 border-b border-cyan-900/40 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold">
          <Navigation className="w-4 h-4 text-cyan-400" />
          <span>KOTA TRAVELS · NATIONAL TRANSPORT REQUIREMENT & FLEET PORTAL</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-[11px]">Select Language:</span>
          <select
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs px-2.5 py-1 rounded-md"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Hero Header */}
      <div className="relative bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 border-b border-cyan-800/30 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-600/50 text-cyan-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Available for Kota Group Companies & All Private / Public Organizations</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white font-serif-title">
              KOTA TRAVELS & TRANSPORTATION
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Comprehensive passenger travel and freight logistics across India. Seamless vehicle matching, transparent rates, verified owners, and guaranteed support for corporations, private enterprises, schools, and individual passengers.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={() => setActiveTab('book')}
              className="px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-sm rounded-xl shadow-lg shadow-cyan-900/40 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Car className="w-4 h-4" />
              <span>REGISTER TRANSPORT REQUIREMENT</span>
            </button>
            <button
              onClick={() => setActiveTab('track')}
              className="px-5 py-3.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-sm rounded-xl border border-cyan-800/40 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>LIVE BOOKING TRACKER</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto mt-8 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-4">
          <GeographicalDropdownBar variant="navbar" />
          <button
            onClick={() => setActiveTab('services')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'services'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            🚗 Transport Services & Modules
          </button>
          <button
            onClick={() => setActiveTab('book')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'book'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            📝 Book Transport – For Everyone
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'track'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            🔍 Live Booking Status Tracker ({transportBookings.length})
          </button>
          <button
            onClick={() => setActiveTab('fleet')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'fleet'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            📋 Registered Vehicle Fleet ({travelVehicleOwners.length})
          </button>
          <button
            onClick={() => setActiveTab('partners')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'partners'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            🤝 Travel Agency Network ({registeredAgencies.length})
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* TAB 1: 3 MAIN REGISTRATION CARDS */}
        {activeTab === 'services' && (
          <div className="space-y-10">
            {/* 3 Main Registration Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Travel Agency Registration */}
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 flex flex-col justify-between hover:border-cyan-500/50 transition">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">Module 1</span>
                    <h3 className="text-xl font-bold text-white mt-1">TRAVEL AGENCY REGISTRATION</h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                      Register your travel agency with Kota Travels. Partner with us to provide verified cabs, buses, and interstate tourist coaches for group contracts and corporate tours across India.
                    </p>
                  </div>
                  <ul className="text-xs text-slate-400 space-y-1.5 pt-2">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Corporate clients & Kota Group projects</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Digital booking &amp; transparent coordination</span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => setShowAgencyModal(true)}
                  className="mt-6 w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-cyan-300 font-bold text-xs rounded-xl border border-cyan-700/50 transition cursor-pointer"
                >
                  REGISTER YOUR TRAVEL AGENCY
                </button>
              </div>

              {/* Card 2: Vehicle Owner Registration */}
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 flex flex-col justify-between hover:border-blue-500/50 transition">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-950 border border-blue-800 flex items-center justify-center text-blue-400">
                    <Car className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">Module 2</span>
                    <h3 className="text-xl font-bold text-white mt-1">VEHICLE OWNER REGISTRATION</h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                      Individual vehicle owners, owner-cum-drivers, and fleet operators can register their cars, passenger vans, LCVs, and trucks to receive regular business and high-return trips.
                    </p>
                  </div>
                  <ul className="text-xs text-slate-400 space-y-1.5 pt-2">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-blue-400" />
                      <span>Cars, SUVs, Vans, LCVs & Heavy Trucks</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-blue-400" />
                      <span>Fuel advances & transparent dispute resolution</span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => setShowVehicleOwnerModal(true)}
                  className="mt-6 w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-blue-300 font-bold text-xs rounded-xl border border-blue-700/50 transition cursor-pointer"
                >
                  REGISTER YOUR VEHICLE
                </button>
              </div>

              {/* Card 3: BOOK TRANSPORT – FOR EVERYONE */}
              <div className="bg-gradient-to-b from-cyan-950/70 via-slate-800 to-slate-800 border-2 border-cyan-500 rounded-2xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden">
                <div className="absolute top-2 right-2">
                  <span className="bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full shadow-xs">
                    New Initiative
                  </span>
                </div>
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-cyan-600 text-white flex items-center justify-center shadow-md">
                    <Navigation className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider">Module 3 · Public & Corporate</span>
                    <h3 className="text-xl font-black text-white mt-1">BOOK TRANSPORT – FOR EVERYONE</h3>
                    <p className="text-xs text-cyan-100/90 mt-2 leading-relaxed font-normal">
                      Kota Travels invites Kota Group companies, private companies, business organizations and individual customers to register their transportation requirements. Whether you need a car, mini van, passenger vehicle or goods vehicle, submit your requirement through Kota Travels.
                    </p>
                  </div>
                  <ul className="text-xs text-cyan-200/80 space-y-1.5 pt-2">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Instant vehicle matching with approved owners</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Passenger cars, tourist vans, LCV & cargo trucks</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Single trip, full day, or monthly long-term contract</span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => setActiveTab('book')}
                  className="mt-6 w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>REGISTER YOUR TRANSPORT REQUIREMENT</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Service Options Breakdown */}
            <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="border-b border-slate-700/80 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Service Framework
                </span>
                <h3 className="text-2xl font-bold text-white mt-1 font-serif-title">
                  Three Flexible Service Options
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Choose the booking mode that best matches your corporate or personal logistics requirement.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-700/60">
                  <div className="text-cyan-400 font-black text-base mb-1">Option A: Book a Vehicle</div>
                  <div className="text-xs font-semibold text-slate-300 mb-2">Immediate or Scheduled Trip</div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Quick dispatch for airport pickups, family vacations, wedding groups, or single-consignment goods transport. Vehicle assignment is guaranteed with verified driver details.
                  </p>
                </div>
                <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-700/60">
                  <div className="text-cyan-400 font-black text-base mb-1">Option B: Request Quotation</div>
                  <div className="text-xs font-semibold text-slate-300 mb-2">Bulk, Outstation & Inter-State</div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Submit cargo volume, multiple pickup points, or long-distance routes. Kota Travels calculates competitive all-inclusive pricing (fuel, toll, permits) within 2 business hours.
                  </p>
                </div>
                <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-700/60">
                  <div className="text-cyan-400 font-black text-base mb-1">Option C: Regular Transport Contract</div>
                  <div className="text-xs font-semibold text-slate-300 mb-2">Recurring & Corporate Logistics</div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Dedicated staff commute buses, daily factory raw material transport, and mandal distribution supply chains with formal service-level agreements (SLA) and monthly GST billing.
                  </p>
                </div>
              </div>
            </div>

            {/* Vehicle Options Showcase */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-cyan-950 text-cyan-400 rounded-xl">
                    <Car className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">Passenger Transportation Fleet</h4>
                    <p className="text-xs text-slate-400">Available across all Mandals and Cities</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="font-bold text-white block">Cars & Sedans</span>
                    <span className="text-[11px] text-slate-400">Dzire, Etios, Aura (1–4 Pax)</span>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="font-bold text-white block">Executive SUVs</span>
                    <span className="text-[11px] text-slate-400">Innova Crysta, Ertiga (6–7 Pax)</span>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="font-bold text-white block">Tourist Vans</span>
                    <span className="text-[11px] text-slate-400">Force Urbania, Tempo (12–20 Pax)</span>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="font-bold text-white block">Luxury Coaches</span>
                    <span className="text-[11px] text-slate-400">AC Sleeper & Semi-Sleeper (36–52 Pax)</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-950 text-blue-400 rounded-xl">
                    <Truck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">Goods Transportation Fleet</h4>
                    <p className="text-xs text-slate-400">Mandal to Port & Inter-State Freight</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="font-bold text-white block">Small Goods Vehicles</span>
                    <span className="text-[11px] text-slate-400">Tata Ace, Mahindra Bolero Maxx (1–2 Tons)</span>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="font-bold text-white block">Light Commercial Vehicles</span>
                    <span className="text-[11px] text-slate-400">Eicher 14ft/17ft/19ft, Tata 407 (3.5–7 Tons)</span>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="font-bold text-white block">Heavy Goods Trucks</span>
                    <span className="text-[11px] text-slate-400">10-Wheeler, Multi-Axle Taurus (16–25 Tons)</span>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="font-bold text-white block">Container & Specialized</span>
                    <span className="text-[11px] text-slate-400">Closed Box, Refrigerated & Open Lorries</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BOOK TRANSPORT FORM */}
        {activeTab === 'book' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/80 px-3 py-1 rounded-full border border-cyan-800">
                Official Registration
              </span>
              <h2 className="text-3xl font-black text-white font-serif-title">
                Book Transport – For Everyone
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
                Fill the requirement details below to register your passenger or freight transport needs. Our central dispatch matches your request with approved vehicle owners and verified travel agencies.
              </p>
            </div>

            {generatedRequestId ? (
              <div className="bg-slate-800 border-2 border-cyan-500 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
                <div className="w-16 h-16 bg-cyan-950 border-2 border-cyan-400 rounded-full flex items-center justify-center text-cyan-300 mx-auto">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-white font-serif-title">
                  Transport Requirement Successfully Registered!
                </h3>
                <p className="text-xs text-slate-300">
                  Your unique transport tracking reference number is:
                </p>
                <div className="bg-slate-900 py-3 px-6 rounded-xl border border-cyan-700 inline-block font-mono text-2xl font-black text-cyan-300 tracking-wider">
                  {generatedRequestId}
                </div>
                <p className="text-xs text-slate-400 max-w-lg mx-auto">
                  Our central logistics coordinators will verify your route, prepare transparent pricing, and assign a verified vehicle. You can track status anytime using this reference number.
                </p>
                <div className="pt-4 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      setTrackQuery(generatedRequestId);
                      setActiveTab('track');
                      setGeneratedRequestId(null);
                    }}
                    className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Track This Booking Now
                  </button>
                  <button
                    onClick={() => setGeneratedRequestId(null)}
                    className="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Submit Another Requirement
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
                {/* 1. Customer Category */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    1. Select Customer Category *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                    {CUSTOMER_CATEGORIES.map((cat) => (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setCustomerCategory(cat)}
                        className={`p-3 rounded-xl border text-left text-xs font-semibold transition cursor-pointer flex items-center justify-between ${
                          customerCategory === cat
                            ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200 ring-1 ring-cyan-400'
                            : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        <span>{cat}</span>
                        {customerCategory === cat && <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0 ml-1.5" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Customer Contact Details */}
                <div className="space-y-4 pt-2 border-t border-slate-700">
                  <label className="block text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    2. Organization & Contact Details
                  </label>

                  {customerCategory !== 'Individual Customer' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">Company / Organization / Trust Name *</label>
                        <input
                          type="text"
                          required
                          value={organizationName}
                          onChange={(e) => setOrganizationName(e.target.value)}
                          placeholder="e.g. Sri Balaji Agro Enterprises Ltd"
                          className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">GSTIN Number (Optional)</label>
                        <input
                          type="text"
                          value={gstNumber}
                          onChange={(e) => setGstNumber(e.target.value)}
                          placeholder="e.g. 37AAAAK0000A1Z5"
                          className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400 uppercase"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Contact Person Name *</label>
                      <input
                        type="text"
                        required
                        value={contactPersonName}
                        onChange={(e) => setContactPersonName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Mobile Number (Calling) *</label>
                      <input
                        type="tel"
                        required
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="10-digit mobile"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">WhatsApp Number *</label>
                      <input
                        type="tel"
                        required
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="WhatsApp number"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Email Address</label>
                      <input
                        type="email"
                        value={emailAddress}
                        onChange={(e) => setEmailAddress(e.target.value)}
                        placeholder="email@example.com"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">State *</label>
                      <input
                        type="text"
                        required
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="State"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">District / Headquarters *</label>
                      <input
                        type="text"
                        required
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="District"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Complete Address / Base Location *</label>
                    <textarea
                      required
                      rows={2}
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                      placeholder="Door / Office number, street, landmark and pincode"
                      className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                    />
                  </div>
                </div>

                {/* 3. Service Option Selection */}
                <div className="space-y-2 pt-2 border-t border-slate-700">
                  <label className="block text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    3. Select Service Option *
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setServiceOption('Book a Vehicle')}
                      className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                        serviceOption === 'Book a Vehicle'
                          ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200 ring-1 ring-cyan-400'
                          : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="font-bold text-xs text-white">A. Book a Vehicle</div>
                      <div className="text-[11px] text-slate-400 mt-1">Single trip, airport ride, or immediate dispatch</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setServiceOption('Request a Transport Quotation')}
                      className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                        serviceOption === 'Request a Transport Quotation'
                          ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200 ring-1 ring-cyan-400'
                          : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="font-bold text-xs text-white">B. Request a Transport Quotation</div>
                      <div className="text-[11px] text-slate-400 mt-1">Multi-city tour, bulk freight, or project logistics</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setServiceOption('Regular Transport Contract')}
                      className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                        serviceOption === 'Regular Transport Contract'
                          ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200 ring-1 ring-cyan-400'
                          : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="font-bold text-xs text-white">C. Regular Transport Contract</div>
                      <div className="text-[11px] text-slate-400 mt-1">Daily employee transport, factory distribution, monthly</div>
                    </button>
                  </div>
                </div>

                {/* 4. Vehicle & Fleet Requirements */}
                <div className="space-y-4 pt-2 border-t border-slate-700">
                  <label className="block text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    4. Vehicle & Fleet Requirements
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Vehicle Category *</label>
                      <select
                        value={vehicleCategory}
                        onChange={(e) => setVehicleCategory(e.target.value as any)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      >
                        <option value="Passenger Vehicles">Passenger Vehicles</option>
                        <option value="Goods Transportation">Goods Transportation</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Vehicle Type / Class *</label>
                      <select
                        value={vehicleType}
                        onChange={(e) => setVehicleType(e.target.value)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      >
                        {vehicleCategory === 'Passenger Vehicles' ? (
                          <>
                            <option value="Car (Sedan / Hatchback)">Car (Sedan / Hatchback - 4 Pax)</option>
                            <option value="Executive SUV">Executive SUV (Innova Crysta - 6/7 Pax)</option>
                            <option value="Tourist Vehicle / Tempo">Tourist Vehicle / Tempo (12–20 Pax)</option>
                            <option value="Mini Van">Mini Van (Omni / Eeco - 5–7 Pax)</option>
                            <option value="Luxury Coach / Bus">Luxury Coach / Bus (36–52 Pax)</option>
                            <option value="Other Passenger Vehicle">Other Passenger Vehicle</option>
                          </>
                        ) : (
                          <>
                            <option value="Small Goods Vehicle">Small Goods Vehicle (Tata Ace / Bolero - 1–2 Tons)</option>
                            <option value="Light Commercial Vehicle">Light Commercial Vehicle (Eicher / 407 - 3.5–7 Tons)</option>
                            <option value="Truck">Heavy Goods Truck (10/12 Wheelers - 16–25 Tons)</option>
                            <option value="Lorry / Container">Container / Lorry (20ft / 32ft)</option>
                            <option value="Refrigerated / Tanker">Refrigerated / Specialized Tanker</option>
                            <option value="Other Goods Vehicle">Other Goods Vehicle</option>
                          </>
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Number of Vehicles Needed *</label>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        required
                        value={numberOfVehicles}
                        onChange={(e) => setNumberOfVehicles(Number(e.target.value))}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      {vehicleCategory === 'Passenger Vehicles'
                        ? 'Number of Passengers & Baggage Requirements *'
                        : 'Weight / Type of Goods to Transport (Tons / Boxes / Commodities) *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={passengersOrLoad}
                      onChange={(e) => setPassengersOrLoad(e.target.value)}
                      placeholder={
                        vehicleCategory === 'Passenger Vehicles'
                          ? 'e.g. 14 Passengers with 10 suitcases'
                          : 'e.g. 4.5 Tons of processed agricultural food grains'
                      }
                      className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                    />
                  </div>
                </div>

                {/* 5. Journey / Route Details */}
                <div className="space-y-4 pt-2 border-t border-slate-700">
                  <label className="block text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    5. Journey & Route Details
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Pickup Location / Starting Point *</label>
                      <input
                        type="text"
                        required
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        placeholder="City, Mandal, Factory, or Landmark"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Destination / Delivery Location *</label>
                      <input
                        type="text"
                        required
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="Destination City / Mandal / Warehouse"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Journey Date *</label>
                      <input
                        type="date"
                        required
                        value={journeyDate}
                        onChange={(e) => setJourneyDate(e.target.value)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Journey Time</label>
                      <input
                        type="text"
                        value={journeyTime}
                        onChange={(e) => setJourneyTime(e.target.value)}
                        placeholder="e.g. 06:30 AM"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Trip Type</label>
                      <select
                        value={tripType}
                        onChange={(e) => setTripType(e.target.value as any)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      >
                        <option value="One-way">One-way</option>
                        <option value="Round Trip">Round Trip</option>
                        <option value="Multi-Day Tour">Multi-Day Tour</option>
                        <option value="Full Day Rental">Full Day Rental</option>
                        <option value="Recurring / Regular Contract">Recurring / Regular Contract</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Recurrence</label>
                      <select
                        value={recurrence}
                        onChange={(e) => setRecurrence(e.target.value as any)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                      >
                        <option value="One-time Requirement">One-time Requirement</option>
                        <option value="Weekly">Weekly Scheduled</option>
                        <option value="Monthly">Monthly Scheduled</option>
                        <option value="Recurring / Regular Contract">Recurring Contract</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Special Instructions / Handling Notes</label>
                    <textarea
                      rows={2}
                      value={additionalInstructions}
                      onChange={(e) => setAdditionalInstructions(e.target.value)}
                      placeholder="e.g. Water-proof container required; GPS tracking needed; English/Telugu speaking driver preferred."
                      className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                    />
                  </div>
                </div>

                {/* Pricing & Policy Acceptance */}
                <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-700 text-xs space-y-2">
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      id="travelTerms"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-1 rounded text-cyan-500 focus:ring-cyan-400"
                    />
                    <label htmlFor="travelTerms" className="text-slate-300 leading-relaxed">
                      I agree to the transparent pricing terms, advance deposit policy, and cancellation policy of Kota Travels. In case of cancellation before 24 hours of scheduled departure, 90% advance is refunded. Driver safety and passenger decorum rules apply.
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-cyan-500 via-blue-600 to-cyan-500 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-sm uppercase tracking-wider rounded-xl shadow-xl transition cursor-pointer"
                >
                  SUBMIT TRANSPORT REQUIREMENT REGISTRATION
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: LIVE BOOKING STATUS TRACKER */}
        {activeTab === 'track' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/80 px-3 py-1 rounded-full border border-cyan-800">
                Transparent Logistics
              </span>
              <h2 className="text-3xl font-black text-white font-serif-title">
                Live Transport Booking Tracker
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
                Check the real-time status of your transport request across the 11 administrative approval stages.
              </p>
            </div>

            <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                  placeholder="Enter Request ID (e.g. KOTA-TRV-REQ-2026-101) or Mobile Number"
                  className="w-full text-xs sm:text-sm pl-11 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-cyan-400"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs sm:text-sm rounded-xl transition cursor-pointer"
              >
                Track Booking
              </button>
            </form>

            {hasSearched && !searchedBooking && (
              <div className="bg-slate-800/80 border border-slate-700 p-8 rounded-2xl text-center space-y-3">
                <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
                <h4 className="text-base font-bold text-white">No Booking Found</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  No transport request was found for "{trackQuery}". Please double check your Request ID or mobile number.
                </p>
              </div>
            )}

            {searchedBooking && (
              <div className="bg-slate-800 border border-cyan-700/60 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700 pb-4">
                  <div>
                    <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                      Request ID
                    </span>
                    <h3 className="text-2xl font-black text-white font-mono">{searchedBooking.requestId}</h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {searchedBooking.customerCategory} · {searchedBooking.contactPersonName} ({maskPhoneDisplay(searchedBooking.mobileNumber)})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Current Status</span>
                    <span className="inline-block mt-1 px-3 py-1 bg-cyan-950 text-cyan-300 border border-cyan-500 rounded-full font-bold text-xs">
                      {searchedBooking.status}
                    </span>
                  </div>
                </div>

                {/* Progress Visualizer */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">11-Stage Progress Tracker</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 text-center text-[10px]">
                    {statusProgressSteps.map((st, idx) => {
                      const isPastOrCurrent =
                        statusProgressSteps.indexOf(searchedBooking.status) >= idx ||
                        searchedBooking.status === st;
                      return (
                        <div
                          key={st}
                          className={`p-2 rounded-lg border font-semibold ${
                            searchedBooking.status === st
                              ? 'bg-cyan-600 border-cyan-400 text-white shadow-md'
                              : isPastOrCurrent
                              ? 'bg-slate-900 border-cyan-800 text-cyan-300'
                              : 'bg-slate-900/40 border-slate-800 text-slate-500'
                          }`}
                        >
                          <div className="text-[9px] text-slate-400">{idx + 1}</div>
                          <div className="truncate">{st}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Route & Quotation Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-2">
                    <h5 className="font-bold text-white flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-cyan-400" />
                      <span>Route & Vehicle</span>
                    </h5>
                    <div>
                      <span className="text-slate-400 block">Route:</span>
                      <span className="font-semibold text-slate-200">
                        {searchedBooking.pickupLocation} ➔ {searchedBooking.destination}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Vehicle Required:</span>
                      <span className="font-semibold text-slate-200">
                        {searchedBooking.numberOfVehicles}x {searchedBooking.vehicleType} ({searchedBooking.passengersOrLoad})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Journey Date & Time:</span>
                      <span className="font-semibold text-slate-200">
                        {searchedBooking.journeyDate} at {searchedBooking.journeyTime} ({searchedBooking.tripType})
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-2">
                    <h5 className="font-bold text-white flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-emerald-400" />
                      <span>Quotation & Allocation</span>
                    </h5>
                    <div>
                      <span className="text-slate-400 block">Estimated Quotation:</span>
                      <span className="font-bold text-emerald-400 text-sm">
                        {searchedBooking.estimatedQuotation || 'Under Preparation by Dispatch'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Assigned Vehicle / Driver:</span>
                      <span className="font-semibold text-slate-200">
                        {searchedBooking.assignedVehicleDetails || 'Pending Vehicle Matching'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Admin Notes:</span>
                      <span className="text-slate-300 italic">
                        {searchedBooking.adminNotes || 'Coordinator is evaluating suitable fleet owners.'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Bookings List */}
            <div className="space-y-4 pt-6">
              <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
                Recent Transportation Requirements ({transportBookings.length})
              </h4>
              <div className="space-y-3">
                {transportBookings.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => {
                      setSearchedBooking(b);
                      setTrackQuery(b.requestId);
                    }}
                    className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-cyan-300 text-xs">{b.requestId}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                          {b.customerCategory}
                        </span>
                      </div>
                      <div className="text-xs text-white font-semibold mt-1">
                        {b.pickupLocation} ➔ {b.destination}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {b.vehicleType} · {b.passengersOrLoad} · {b.journeyDate}
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                      <span className="text-[11px] font-bold text-cyan-400 px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-800">
                        {b.status}
                      </span>
                      <span className="text-[10px] text-slate-400">Click to inspect</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: REGISTERED FLEET */}
        {activeTab === 'fleet' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Approved Owners & Operators
                </span>
                <h3 className="text-2xl font-bold text-white mt-1 font-serif-title">
                  Registered Vehicle Fleet
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Verified owner-cum-drivers and operators matched with customer requirements.
                </p>
              </div>
              <button
                onClick={() => setShowVehicleOwnerModal(true)}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition cursor-pointer self-start sm:self-auto"
              >
                + Register New Vehicle
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {travelVehicleOwners.map((v) => (
                <div key={v.id} className="bg-slate-800 border border-slate-700/80 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-cyan-400">{v.ownerId}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {v.verificationStatus}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">{v.vehicleType}</h4>
                    <p className="text-xs font-mono text-slate-300">{v.vehicleNumber}</p>
                  </div>
                  <div className="text-xs text-slate-400 space-y-1 pt-2 border-t border-slate-700">
                    <div>Owner: <span className="text-slate-200 font-semibold">{v.ownerName}</span></div>
                    <div>Location: <span className="text-slate-200">{v.district}, {v.state}</span></div>
                    <div>Capacity: <span className="text-slate-200">{v.seatingOrLoadCapacity}</span></div>
                    <div>Permit: <span className="text-slate-200">{v.permitStatus}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: TRAVEL AGENCIES */}
        {activeTab === 'partners' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Network Partners
                </span>
                <h3 className="text-2xl font-bold text-white mt-1 font-serif-title">
                  Registered Travel Agency Network
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Travel agencies managing regional operations and multi-vehicle group bookings.
                </p>
              </div>
              <button
                onClick={() => setShowAgencyModal(true)}
                className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl transition cursor-pointer self-start sm:self-auto"
              >
                + Register Travel Agency
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {registeredAgencies.map((a) => (
                <div key={a.id} className="bg-slate-800 border border-slate-700/80 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-cyan-400">{a.agencyId}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700">
                      {a.status}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">{a.agencyName}</h4>
                    <p className="text-xs text-slate-300">Authorized Representative: {a.contactPerson}</p>
                  </div>
                  <div className="text-xs text-slate-400 space-y-1 pt-2 border-t border-slate-700">
                    <div>Headquarters: <span className="text-slate-200">{a.city}, {a.district}, {a.state}</span></div>
                    <div>Active Fleet Size: <span className="text-slate-200 font-bold">{a.fleetSize} Vehicles</span></div>
                    <div>
                      Services:
                      <div className="flex flex-wrap gap-1 mt-1">
                        {a.servicesOffered.map((s, idx) => (
                          <span key={idx} className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-cyan-300 border border-slate-700">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: REGISTER TRAVEL AGENCY */}
      {showAgencyModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-cyan-700/60 rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <h3 className="font-bold text-white text-base">Travel Agency Registration</h3>
              <button
                onClick={() => {
                  setShowAgencyModal(false);
                  setAgencySuccessMsg(null);
                }}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            {agencySuccessMsg ? (
              <div className="p-4 bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs rounded-xl space-y-2 text-center">
                <CheckCircle className="w-8 h-8 mx-auto" />
                <div className="font-bold text-sm">{agencySuccessMsg}</div>
                <p className="text-slate-300">Kota Travels network team will contact you for fleet verification.</p>
                <button
                  onClick={() => {
                    setShowAgencyModal(false);
                    setAgencySuccessMsg(null);
                  }}
                  className="mt-3 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterAgency} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 mb-1">Agency / Company Name *</label>
                  <input
                    type="text"
                    required
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    placeholder="Travel Agency Name"
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 mb-1">Contact Person *</label>
                    <input
                      type="text"
                      required
                      value={agencyContactPerson}
                      onChange={(e) => setAgencyContactPerson(e.target.value)}
                      placeholder="Proprietor / Manager"
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      value={agencyMobile}
                      onChange={(e) => setAgencyMobile(e.target.value)}
                      placeholder="10-digit mobile"
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 mb-1">State *</label>
                    <input
                      type="text"
                      required
                      value={agencyState}
                      onChange={(e) => setAgencyState(e.target.value)}
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">District *</label>
                    <input
                      type="text"
                      required
                      value={agencyDistrict}
                      onChange={(e) => setAgencyDistrict(e.target.value)}
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">City / Town *</label>
                    <input
                      type="text"
                      required
                      value={agencyCity}
                      onChange={(e) => setAgencyCity(e.target.value)}
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Fleet Size (Number of Vehicles) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={agencyFleetSize}
                    onChange={(e) => setAgencyFleetSize(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Services Offered (Comma Separated)</label>
                  <input
                    type="text"
                    value={agencyServices}
                    onChange={(e) => setAgencyServices(e.target.value)}
                    placeholder="Outstation, Buses, Cabs, Goods transport"
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition"
                >
                  Submit Travel Agency Registration
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: REGISTER VEHICLE OWNER */}
      {showVehicleOwnerModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-blue-700/60 rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <h3 className="font-bold text-white text-base">Vehicle Owner Registration</h3>
              <button
                onClick={() => {
                  setShowVehicleOwnerModal(false);
                  setVehicleSuccessMsg(null);
                }}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            {vehicleSuccessMsg ? (
              <div className="p-4 bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs rounded-xl space-y-2 text-center">
                <CheckCircle className="w-8 h-8 mx-auto" />
                <div className="font-bold text-sm">{vehicleSuccessMsg}</div>
                <p className="text-slate-300">Your vehicle is registered into Kota Travels fleet system.</p>
                <button
                  onClick={() => {
                    setShowVehicleOwnerModal(false);
                    setVehicleSuccessMsg(null);
                  }}
                  className="mt-3 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterVehicleOwner} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 mb-1">Owner Full Name *</label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Owner / Driver Name"
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      value={ownerMobile}
                      onChange={(e) => setOwnerMobile(e.target.value)}
                      placeholder="10-digit mobile"
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">State *</label>
                    <input
                      type="text"
                      required
                      value={ownerState}
                      onChange={(e) => setOwnerState(e.target.value)}
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 mb-1">District / Base Location *</label>
                    <input
                      type="text"
                      required
                      value={ownerDistrict}
                      onChange={(e) => setOwnerDistrict(e.target.value)}
                      placeholder="District"
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">Vehicle Registration Number *</label>
                    <input
                      type="text"
                      required
                      value={ownerVehicleNumber}
                      onChange={(e) => setOwnerVehicleNumber(e.target.value)}
                      placeholder="e.g. AP-16-TX-1234"
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white uppercase"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 mb-1">Vehicle Model & Make *</label>
                    <input
                      type="text"
                      required
                      value={ownerVehicleType}
                      onChange={(e) => setOwnerVehicleType(e.target.value)}
                      placeholder="e.g. Innova Crysta / Eicher LCV"
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">Capacity (Seats / Tons) *</label>
                    <input
                      type="text"
                      required
                      value={ownerCapacity}
                      onChange={(e) => setOwnerCapacity(e.target.value)}
                      placeholder="e.g. 7 Seater or 3.5 Tons"
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Permit Status *</label>
                  <select
                    value={ownerPermit}
                    onChange={(e) => setOwnerPermit(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="All India Tourist Permit">All India Tourist Permit</option>
                    <option value="State Permit">State Permit</option>
                    <option value="National Goods Permit">National Goods Permit</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition"
                >
                  Submit Vehicle Owner Registration
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
