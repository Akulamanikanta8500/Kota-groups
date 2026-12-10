import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  TransportRequirementBooking,
  TransportBookingStatus,
  TransportCustomerCategory
} from '../../types';
import {
  Car,
  Truck,
  Building2,
  Calendar,
  Clock,
  MapPin,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  Plus,
  Trash2,
  Edit,
  DollarSign,
  UserCheck,
  ShieldCheck,
  Phone,
  Mail,
  ChevronDown,
  Navigation
} from 'lucide-react';

const STATUS_LIST: TransportBookingStatus[] = [
  'Request Submitted',
  'Under Review',
  'Vehicle Available',
  'Quotation Sent',
  'Quotation Accepted',
  'Advance Paid',
  'Vehicle Assigned',
  'Trip Started',
  'Service Completed',
  'Cancelled',
  'Refund Processed'
];

export const AdminTravelManagement: React.FC = () => {
  const {
    transportBookings,
    travelVehicleOwners,
    registeredAgencies,
    updateTransportBookingStatus,
    deleteTransportBooking,
    addTravelVehicleOwner,
    addRegisteredAgency
  } = useApp();

  const [activeTab, setActiveTab] = useState<'bookings' | 'fleet' | 'agencies' | 'stats'>('bookings');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Booking for detail / editing modal
  const [selectedBooking, setSelectedBooking] = useState<TransportRequirementBooking | null>(null);
  const [editStatus, setEditStatus] = useState<TransportBookingStatus>('Request Submitted');
  const [editQuotation, setEditQuotation] = useState('');
  const [editCharges, setEditCharges] = useState('');
  const [editPaymentTerms, setEditPaymentTerms] = useState('');
  const [editVehicleId, setEditVehicleId] = useState('');
  const [editVehicleDetails, setEditVehicleDetails] = useState('');
  const [editDriverOrAgency, setEditDriverOrAgency] = useState('');
  const [editAdminNotes, setEditAdminNotes] = useState('');

  const openEditModal = (b: TransportRequirementBooking) => {
    setSelectedBooking(b);
    setEditStatus(b.status);
    setEditQuotation(b.estimatedQuotation || '');
    setEditCharges(b.applicableCharges || '');
    setEditPaymentTerms(b.paymentTerms || '');
    setEditVehicleId(b.assignedVehicleId || '');
    setEditVehicleDetails(b.assignedVehicleDetails || '');
    setEditDriverOrAgency(b.assignedDriverOrAgency || '');
    setEditAdminNotes(b.adminNotes || '');
  };

  const handleSaveBookingUpdates = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;

    updateTransportBookingStatus(selectedBooking.id, editStatus, {
      estimatedQuotation: editQuotation || undefined,
      applicableCharges: editCharges || undefined,
      paymentTerms: editPaymentTerms || undefined,
      assignedVehicleId: editVehicleId || undefined,
      assignedVehicleDetails: editVehicleDetails || undefined,
      assignedDriverOrAgency: editDriverOrAgency || undefined,
      adminNotes: editAdminNotes || undefined
    });

    setSelectedBooking(null);
  };

  const filteredBookings = transportBookings.filter((b) => {
    const matchesCat = categoryFilter === 'all' || b.customerCategory === categoryFilter;
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      b.requestId.toLowerCase().includes(q) ||
      b.contactPersonName.toLowerCase().includes(q) ||
      b.mobileNumber.toLowerCase().includes(q) ||
      (b.organizationName && b.organizationName.toLowerCase().includes(q)) ||
      b.pickupLocation.toLowerCase().includes(q) ||
      b.destination.toLowerCase().includes(q);
    return matchesCat && matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Header & Metrics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif-title flex items-center gap-2">
            <span>🚗</span>
            <span>Kota Travels & Transport Requirements Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Central Dispatch Dashboard for Kota Group, private companies, institutions, and individual passenger/cargo bookings.
          </p>
        </div>

        {/* Tab Pills */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'bookings'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📋 Transport Requirements ({transportBookings.length})
          </button>
          <button
            onClick={() => setActiveTab('fleet')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'fleet'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🚗 Registered Fleet ({travelVehicleOwners.length})
          </button>
          <button
            onClick={() => setActiveTab('agencies')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'agencies'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🤝 Travel Agencies ({registeredAgencies.length})
          </button>
        </div>
      </div>

      {/* TAB 1: BOOKINGS MANAGEMENT */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {/* Filters & Search Bar */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Request ID, customer name, mobile, location..."
                  className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-cyan-500"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
              >
                <option value="all">All Customer Categories</option>
                <option value="Kota Group Company / Department">Kota Group Companies</option>
                <option value="Private Company">Private Companies</option>
                <option value="Business Organization / Commercial Enterprise">Business Enterprises</option>
                <option value="Individual Customer">Individual Customers</option>
                <option value="Educational Institution / School / College">Educational Institutions</option>
                <option value="NGO / Charitable Trust / Event Organizer">NGOs & Trusts</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
              >
                <option value="all">All Booking Statuses</option>
                {STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-xs text-slate-500 font-semibold">
              Showing {filteredBookings.length} of {transportBookings.length} requests
            </div>
          </div>

          {/* Bookings Table */}
          <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th className="p-3">Request ID & Date</th>
                  <th className="p-3">Customer & Category</th>
                  <th className="p-3">Route & Journey</th>
                  <th className="p-3">Vehicle & Load</th>
                  <th className="p-3">Quotation & Allocation</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No transport requirements found matching the current filters.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3">
                        <div className="font-mono font-bold text-cyan-700">{b.requestId}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{b.submittedAt.slice(0, 16)}</div>
                        <span className="inline-block mt-1 text-[10px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                          {b.serviceOption}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{b.contactPersonName}</div>
                        {b.organizationName && (
                          <div className="text-[11px] text-slate-600 font-medium">{b.organizationName}</div>
                        )}
                        <div className="text-[11px] text-slate-500">{b.mobileNumber}</div>
                        <span className="text-[10px] text-cyan-800 font-semibold">{b.customerCategory}</span>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800">
                          {b.pickupLocation} ➔ {b.destination}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {b.journeyDate} at {b.journeyTime} ({b.tripType})
                        </div>
                        <div className="text-[10px] text-slate-400">Recurrence: {b.recurrence}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800">
                          {b.numberOfVehicles}x {b.vehicleType}
                        </div>
                        <div className="text-[11px] text-slate-500">{b.vehicleCategory}</div>
                        <div className="text-[10px] text-slate-400">{b.passengersOrLoad}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-emerald-700">
                          {b.estimatedQuotation || 'Pending Quote'}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          {b.assignedVehicleDetails || 'No Vehicle Assigned'}
                        </div>
                        {b.assignedDriverOrAgency && (
                          <div className="text-[10px] text-slate-500 font-medium">
                            Driver/Agency: {b.assignedDriverOrAgency}
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            b.status === 'Service Completed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : b.status === 'Vehicle Assigned' || b.status === 'Trip Started'
                              ? 'bg-blue-100 text-blue-800'
                              : b.status === 'Quotation Sent' || b.status === 'Quotation Accepted'
                              ? 'bg-amber-100 text-amber-800'
                              : b.status === 'Cancelled'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-cyan-100 text-cyan-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(b)}
                            className="p-1.5 bg-slate-100 hover:bg-cyan-100 text-cyan-700 rounded-md transition cursor-pointer"
                            title="Edit Quotation, Assign Vehicle & Status"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete transport requirement ${b.requestId}?`)) {
                                deleteTransportBooking(b.id);
                              }
                            }}
                            className="p-1.5 bg-slate-100 hover:bg-rose-100 text-rose-700 rounded-md transition cursor-pointer"
                            title="Delete Booking"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: REGISTERED FLEET */}
      {activeTab === 'fleet' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {travelVehicleOwners.map((v) => (
              <div key={v.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cyan-700">{v.ownerId}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {v.verificationStatus}
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm">{v.vehicleType}</h4>
                <div className="font-mono text-xs font-bold text-slate-700">{v.vehicleNumber}</div>
                <div className="text-xs text-slate-500 pt-1 border-t border-slate-100 space-y-0.5">
                  <div>Owner: <span className="font-semibold text-slate-800">{v.ownerName}</span> ({v.mobileNumber})</div>
                  <div>Base: {v.district}, {v.state}</div>
                  <div>Capacity: {v.seatingOrLoadCapacity}</div>
                  <div>Permit: {v.permitStatus}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: TRAVEL AGENCIES */}
      {activeTab === 'agencies' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {registeredAgencies.map((a) => (
              <div key={a.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cyan-700">{a.agencyId}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
                    {a.status}
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-base">{a.agencyName}</h4>
                <div className="text-xs text-slate-600">Contact: {a.contactPerson} ({a.mobileNumber})</div>
                <div className="text-xs text-slate-500 pt-1 border-t border-slate-100 space-y-0.5">
                  <div>HQ: {a.city}, {a.district}, {a.state}</div>
                  <div>Fleet Size: <span className="font-bold text-slate-800">{a.fleetSize} Vehicles</span></div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {a.servicesOffered.map((s, idx) => (
                      <span key={idx} className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: EDIT BOOKING STATUS & VEHICLE ALLOCATION */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] font-bold text-cyan-700 uppercase">Manage Booking</span>
                <h3 className="font-bold text-slate-900 text-base font-mono">{selectedBooking.requestId}</h3>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveBookingUpdates} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Booking Status * (11 Stages)</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as TransportBookingStatus)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-800"
                  >
                    {STATUS_LIST.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Estimated Quotation (₹)</label>
                  <input
                    type="text"
                    value={editQuotation}
                    onChange={(e) => setEditQuotation(e.target.value)}
                    placeholder="e.g. ₹28,000 all-inclusive"
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-800 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Applicable Charges & Inclusions</label>
                  <input
                    type="text"
                    value={editCharges}
                    onChange={(e) => setEditCharges(e.target.value)}
                    placeholder="Fuel, Toll, Driver Batta included"
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Payment & Advance Terms</label>
                  <input
                    type="text"
                    value={editPaymentTerms}
                    onChange={(e) => setEditPaymentTerms(e.target.value)}
                    placeholder="e.g. 30% advance, balance on completion"
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>
              </div>

              {/* Vehicle Matching Selector */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-800 uppercase text-[11px] flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-cyan-600" />
                  <span>Fleet & Vehicle Matching Engine</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 mb-1">Select Registered Vehicle</label>
                    <select
                      value={editVehicleId}
                      onChange={(e) => {
                        const vId = e.target.value;
                        setEditVehicleId(vId);
                        const match = travelVehicleOwners.find((o) => o.ownerId === vId);
                        if (match) {
                          setEditVehicleDetails(`${match.vehicleType} (${match.vehicleNumber})`);
                          setEditDriverOrAgency(match.ownerName);
                        }
                      }}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="">-- Choose from Registered Fleet --</option>
                      {travelVehicleOwners.map((o) => (
                        <option key={o.ownerId} value={o.ownerId}>
                          {o.ownerId}: {o.vehicleType} - {o.vehicleNumber} ({o.ownerName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-600 mb-1">Assigned Vehicle Details</label>
                    <input
                      type="text"
                      value={editVehicleDetails}
                      onChange={(e) => setEditVehicleDetails(e.target.value)}
                      placeholder="Vehicle Make & Reg Number"
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">Assigned Driver / Agency Partner</label>
                  <input
                    type="text"
                    value={editDriverOrAgency}
                    onChange={(e) => setEditDriverOrAgency(e.target.value)}
                    placeholder="Driver Name & Contact Number or Travel Agency"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Administrative Notes</label>
                <textarea
                  rows={2}
                  value={editAdminNotes}
                  onChange={(e) => setEditAdminNotes(e.target.value)}
                  placeholder="Internal coordinator notes, GPS status, dispatch updates"
                  className="w-full p-2.5 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-700 hover:bg-cyan-600 text-white font-bold rounded-lg shadow-sm"
                >
                  Save Booking Updates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
