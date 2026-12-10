import React, { useState } from 'react';
import { SubCompanyConfig } from '../../types';
import { useApp } from '../../context/AppContext';
import { MapPin, Phone, MessageSquare, Mail, Edit3, Save, CheckCircle, Camera, ExternalLink, Building2 } from 'lucide-react';

interface CompanyContactProps {
  company: SubCompanyConfig;
}

export const CompanyContact: React.FC<CompanyContactProps> = ({ company }) => {
  const { isAdminLoggedIn, updateCompanyConfig } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [address, setAddress] = useState(company.contact.officeAddress || '');
  const [mobile, setMobile] = useState(company.contact.mobileNumber || '');
  const [whatsapp, setWhatsapp] = useState(company.contact.whatsappNumber || '');
  const [email, setEmail] = useState(company.contact.emailAddress || '');
  const [mapsUrl, setMapsUrl] = useState(company.contact.googleMapsLocation || '');
  const [additional, setAdditional] = useState(company.contact.additionalInfo || '');
  const [officePhoto, setOfficePhoto] = useState(company.contact.officePhotograph || '');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = () => {
    updateCompanyConfig(company.id, {
      contact: {
        officeAddress: address,
        mobileNumber: mobile,
        whatsappNumber: whatsapp,
        emailAddress: email,
        googleMapsLocation: mapsUrl,
        additionalInfo: additional,
        officePhotograph: officePhoto
      }
    });
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleOfficePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setOfficePhoto(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const hasAnyContactInfo =
    Boolean(company.contact.officeAddress) ||
    Boolean(company.contact.mobileNumber) ||
    Boolean(company.contact.whatsappNumber) ||
    Boolean(company.contact.emailAddress) ||
    Boolean(company.contact.googleMapsLocation) ||
    Boolean(company.contact.officePhotograph);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white p-1 flex items-center justify-center">
          <img
            src={company.logoImage || (company.id === 'kota_construction_and_infra' ? '/assets/aistudio/logo__constraction_81dd36b5.jpeg' : '/assets/aistudio/logo__constraction_81dd36b5.jpeg')}
            alt={`${company.name} Logo`}
            className="w-full h-full object-contain"
          />
        </div>
        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2 ${company.themeColor.badge}`}>
          Official Contact & Headquarters
        </span>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title">
          Contact {company.name}
        </h2>
        <p className="mt-2 text-sm text-slate-600 max-w-2xl mx-auto">
          Get in touch with authorized management, constituency representatives, and operational desks.
        </p>

        {isAdminLoggedIn && (
          <div className="mt-4 flex items-center justify-center gap-3">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Contact Details (Main Admin)</span>
              </button>
            ) : (
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Contact Details</span>
              </button>
            )}
            {saveSuccess && (
              <span className="text-xs text-emerald-600 flex items-center gap-1 font-medium">
                <CheckCircle className="w-4 h-4" /> Updated Successfully!
              </span>
            )}
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm border-b pb-2">
            Main Admin Contact Information Editor
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Registered Office Address
            </label>
            <textarea
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Building, street, constituency, district, state, pin..."
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Official Contact Mobile Number
              </label>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98450 XXXXX"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                WhatsApp Desk Number
              </label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+91 98450 XXXXX"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Official Corporate Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@kotagroupindia.com"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Google Maps Location URL
              </label>
              <input
                type="url"
                value={mapsUrl}
                onChange={(e) => setMapsUrl(e.target.value)}
                placeholder="https://maps.google.com/?q=..."
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Office Photograph (Upload or replace)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={handleOfficePhotoUpload}
                className="text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
              />
              {officePhoto && (
                <button
                  type="button"
                  onClick={() => setOfficePhoto('')}
                  className="text-xs text-red-600 hover:underline"
                >
                  Remove Photo
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Additional Contact Instructions / Timings
            </label>
            <textarea
              rows={2}
              value={additional}
              onChange={(e) => setAdditional(e.target.value)}
              placeholder="Working hours: 9:30 AM - 6:00 PM IST (Mon-Sat)..."
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          <div className="pt-2">
            <button
              onClick={handleSave}
              className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition"
            >
              Publish Contact Details
            </button>
          </div>
        </div>
      ) : hasAnyContactInfo ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {company.contact.officePhotograph && (
            <div className="w-full h-56 sm:h-72 overflow-hidden bg-slate-100">
              <img
                src={company.contact.officePhotograph}
                alt="Headquarters"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {company.contact.officeAddress && (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="p-2.5 rounded-lg bg-blue-100 text-blue-700 shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-slate-500 uppercase tracking-wider">
                      Office Address
                    </h4>
                    <p className="text-sm font-medium text-slate-800 mt-1 whitespace-pre-line leading-relaxed">
                      {company.contact.officeAddress}
                    </p>
                    {company.contact.googleMapsLocation && (
                      <a
                        href={company.contact.googleMapsLocation}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-semibold mt-2"
                      >
                        <span>View on Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {company.contact.mobileNumber && (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="p-2.5 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-slate-500 uppercase tracking-wider">
                      Phone Support
                    </h4>
                    <p className="text-sm font-semibold text-slate-800 mt-1 font-mono">
                      {company.contact.mobileNumber}
                    </p>
                    <a
                      href={`tel:${company.contact.mobileNumber.replace(/\s+/g, '')}`}
                      className="inline-block text-xs text-emerald-700 hover:underline mt-1 font-medium"
                    >
                      Call Administrative Desk
                    </a>
                  </div>
                </div>
              )}

              {company.contact.whatsappNumber && (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="p-2.5 rounded-lg bg-green-100 text-green-700 shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-slate-500 uppercase tracking-wider">
                      WhatsApp Desk
                    </h4>
                    <p className="text-sm font-semibold text-slate-800 mt-1 font-mono">
                      {company.contact.whatsappNumber}
                    </p>
                    <a
                      href={`https://wa.me/${company.contact.whatsappNumber.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs text-green-700 hover:underline mt-1 font-medium"
                    >
                      Chat on WhatsApp
                    </a>
                  </div>
                </div>
              )}

              {company.contact.emailAddress && (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="p-2.5 rounded-lg bg-sky-100 text-sky-700 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-slate-500 uppercase tracking-wider">
                      Official Email
                    </h4>
                    <p className="text-sm font-semibold text-slate-800 mt-1">
                      {company.contact.emailAddress}
                    </p>
                    <a
                      href={`mailto:${company.contact.emailAddress}`}
                      className="inline-block text-xs text-sky-700 hover:underline mt-1 font-medium"
                    >
                      Send Official Inquiry
                    </a>
                  </div>
                </div>
              )}
            </div>

            {company.contact.additionalInfo && (
              <div className="p-4 rounded-xl bg-slate-50 text-xs text-slate-600 border border-slate-100">
                <span className="font-semibold text-slate-700 block mb-1">Additional Information:</span>
                <p className="whitespace-pre-line">{company.contact.additionalInfo}</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-xs">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="text-base font-semibold text-slate-800">Contact Information Updating</h4>
          <p className="text-xs text-slate-500 mt-1">
            Official office coordinates, communication lines, and constituency help desks for {company.name} are being published by the Main Admin.
          </p>
          {isAdminLoggedIn && (
            <button
              onClick={() => setIsEditing(true)}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Enter Official Contact Details Now</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
