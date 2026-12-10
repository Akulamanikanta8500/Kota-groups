import React, { useState } from 'react';
import { SubCompanyConfig } from '../../types';
import { useApp } from '../../context/AppContext';
import { Camera, Edit3, Save, CheckCircle, FileText, Upload } from 'lucide-react';
import { LeadershipVoicePlayer } from '../accessibility/LeadershipVoicePlayer';
import { ArianPublicDeclarationSection } from './views/ArianPublicDeclarationSection';
import { SionaPublicDeclarationSection } from './views/SionaPublicDeclarationSection';
import { ManufacturingPublicDeclarationSection } from './views/ManufacturingPublicDeclarationSection';
import { CourierPublicDeclarationSection } from './views/CourierPublicDeclarationSection';
import { FashionPublicDeclarationSection } from './views/FashionPublicDeclarationSection';
import { BrickPublicDeclarationSection } from './views/BrickPublicDeclarationSection';
import { TravelAgencyPublicDeclarationSection } from './views/TravelAgencyPublicDeclarationSection';
import { HealthMedicalPublicDeclarationSection } from './views/HealthMedicalPublicDeclarationSection';
import { GemsJewelleryPublicDeclarationSection } from './views/GemsJewelleryPublicDeclarationSection';
import { VictoriaPublicDeclarationSection } from './views/VictoriaPublicDeclarationSection';
import { ManpowerPublicDeclarationSection } from './views/ManpowerPublicDeclarationSection';
import { LeatherFootwearPublicDeclarationSection } from './views/LeatherFootwearPublicDeclarationSection';
import { ConstructionInfraPublicDeclarationSection } from './views/ConstructionInfraPublicDeclarationSection';
import { FoodCourtFounderMessageSection } from './views/FoodCourtFounderMessageSection';

interface CompanyAboutUsProps {
  company: SubCompanyConfig;
}

export const CompanyAboutUs: React.FC<CompanyAboutUsProps> = ({ company }) => {
  const { isAdminLoggedIn, updateCompanyConfig } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(company.aboutText || '');
  const [founderTitle, setFounderTitle] = useState(company.founder.title || '');
  const [founderBio, setFounderBio] = useState(company.founder.bioContent || '');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = () => {
    updateCompanyConfig(company.id, {
      aboutText: editedText,
      founder: {
        ...company.founder,
        title: founderTitle,
        bioContent: founderBio
      }
    });
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          updateCompanyConfig(company.id, {
            founder: {
              ...company.founder,
              photoUrl: reader.result
            }
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white p-1 flex items-center justify-center">
          <img
            src={company.logoImage || (company.id === 'kota_construction_and_infra' ? '/assets/aistudio/logo__constraction_81dd36b5.jpeg' : '/assets/aistudio/logo__constraction_81dd36b5.jpeg')}
            alt={`${company.name} Logo`}
            className="w-full h-full object-contain"
          />
        </div>
        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2 ${company.themeColor.badge}`}>
          Leadership & Mission
        </span>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title">
          About {company.name}
        </h2>
        <p className="mt-2 text-sm text-slate-600 max-w-2xl mx-auto">
          Dedicated to grassroots socioeconomic upliftment through ethical enterprise, skill building, and transparent partnership.
        </p>

        {isAdminLoggedIn && (
          <div className="mt-4 flex items-center justify-center gap-3">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit About Us & Founder Profile (Admin)</span>
              </button>
            ) : (
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            )}
            {saveSuccess && (
              <span className="text-xs text-emerald-600 flex items-center gap-1 font-medium">
                <CheckCircle className="w-4 h-4" /> Saved Successfully!
              </span>
            )}
          </div>
        )}
      </div>

      {/* Founder Profile Card with 3D-Style Frame */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-sm mb-12">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* 3D Frame Container */}
          <div className="shrink-0 flex flex-col items-center">
            <div className="frame-3d w-48 sm:w-56">
              <div className={`frame-3d-inner aspect-4/5 relative overflow-hidden flex items-center justify-center ${company.id === 'arian_trade_agency' || company.id === 'kota_manufacturing_units' || company.id === 'kota_courier_service' || company.id === 'kota_fashion_design' || company.id === 'brick_industries' || company.id === 'kota_travel_agency' || company.id === 'kota_institute_of_health_and_medical_sciences' || company.id === 'kota_gems_and_jewellery' || company.id === 'victoria_global_educational_society' || company.id === 'kota_manpower_and_security' || company.id === 'kota_leather_and_footwear' || company.id === 'kota_construction_and_infra' || company.id === 'kota_food_court' ? 'bg-white p-2' : 'bg-slate-900'}`}>
                <img
                  src={company.founder.photoUrl}
                  alt={company.founder.name}
                  className={`w-full h-full ${company.id === 'arian_trade_agency' || company.id === 'kota_manufacturing_units' || company.id === 'kota_courier_service' || company.id === 'kota_fashion_design' || company.id === 'brick_industries' || company.id === 'kota_travel_agency' || company.id === 'kota_institute_of_health_and_medical_sciences' || company.id === 'kota_gems_and_jewellery' || company.id === 'victoria_global_educational_society' || company.id === 'kota_manpower_and_security' || company.id === 'kota_leather_and_footwear' || company.id === 'kota_construction_and_infra' || company.id === 'kota_food_court' ? 'object-contain' : 'object-cover object-top'}`}
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {isAdminLoggedIn && (
              <label className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md border border-slate-300 cursor-pointer transition">
                <Camera className="w-3.5 h-3.5" />
                <span>Replace Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
            <p className="text-[11px] text-slate-400 mt-1 italic text-center max-w-[200px]">
              Preserving original authentic photograph
            </p>
          </div>

          {/* Profile details */}
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-2xl font-bold text-slate-900 font-serif-title">
              {company.founder.name}
            </h3>
            {isEditing ? (
              <div className="mt-2 space-y-3">
                <input
                  type="text"
                  value={founderTitle}
                  onChange={(e) => setFounderTitle(e.target.value)}
                  placeholder="Founder Title / Designation"
                  className="w-full text-sm px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
                <textarea
                  value={founderBio}
                  onChange={(e) => setFounderBio(e.target.value)}
                  rows={6}
                  placeholder="Enter detailed leadership profile / bio..."
                  className="w-full text-sm px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            ) : (
              <>
                <p className="text-sm font-medium text-blue-700 mt-1">
                  {company.founder.title}
                </p>
                <div className="mt-4 text-sm text-slate-600 leading-relaxed whitespace-pre-line space-y-3">
                  {company.founder.bioContent ? (
                    <p>{company.founder.bioContent}</p>
                  ) : (
                    <p className="text-slate-500 italic">
                      Under the visionary stewardship of our Founder, this initiative is crafted to empower families, nurture self-reliance, and provide verifiable career pathways for youth across India.
                    </p>
                  )}
                </div>
                <LeadershipVoicePlayer
                  id={`company-about-founder-${company.id}`}
                  speakerName={company.founder.name}
                  speakerRole={company.founder.title}
                  roleTone="founder"
                  variant="editorial"
                  className="mt-4 text-left"
                  messageText={
                    company.founder.bioContent ||
                    `Message from ${company.founder.name}, ${company.founder.title} of ${company.name}. Under the visionary stewardship of our Founder, this initiative is crafted to empower families, nurture self-reliance, and provide verifiable career pathways for youth across India.`
                  }
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Common Founder & Independent Entity Governance Notice */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Unified Presentation &amp; Independent Entity Governance
          </span>
          <span className="text-[11px] font-mono text-slate-600 bg-white px-2.5 py-0.5 rounded border border-slate-200 w-fit">
            DB: {company.id}.db
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700 leading-relaxed">
          <div className="bg-white rounded-xl p-3.5 border border-slate-200">
            <p className="font-bold text-slate-900 mb-1">One Common Founder Across Ecosystem</p>
            <p>
              <strong>Sri Kota Narasimha Murthy</strong> serves as the Common Founder across KOTA GROUP INDIA (Reg. No. 29/2017), KECTINDIA Trust (Reg. No. 176/2008), and the Business Circle framework presented in this unified application.
            </p>
          </div>
          <div className="bg-white rounded-xl p-3.5 border border-slate-200">
            <p className="font-bold text-slate-900 mb-1">Independent Registration, Management &amp; Records</p>
            <p>
              A common Founder does <strong>not</strong> imply common registration, merged ownership, or identical management. <strong>{company.name}</strong> retains its own independent legal registration, management, leadership ({company.founder.name}), projects, and isolated database ({company.id}.db).
            </p>
          </div>
        </div>
      </div>

      {/* Main About Us Text Content Area */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-xs">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <h4 className="text-lg font-bold text-slate-900 font-serif-title">
            Organizational Background & Social Welfare Mission
          </h4>
          <span className="text-xs text-slate-500 font-mono">{company.shortName || company.name} · Independent Entity Record</span>
        </div>

        {isEditing ? (
          <div>
            <textarea
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              rows={8}
              placeholder="Type, edit, and format the official About Us content for this enterprise here..."
              className="w-full text-sm p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden leading-relaxed"
            />
            <p className="text-xs text-slate-400 mt-1">
              Changes saved will be displayed immediately to website visitors and partner applicants.
            </p>
          </div>
        ) : (
          <div className="text-sm text-slate-700 leading-relaxed space-y-4">
            {company.aboutText ? (
              <p className="whitespace-pre-line">{company.aboutText}</p>
            ) : (
              <p className="whitespace-pre-line">{company.projectBackground}</p>
            )}

            {company.objectives && company.objectives.length > 0 && (
              <div className="mt-6 pt-6 border-t border-slate-100">
                <h5 className="font-semibold text-slate-900 mb-3 text-xs uppercase tracking-wider">
                  Core Objectives & Deliverables
                </h5>
                <ul className="space-y-2.5">
                  {company.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {!isEditing && company.id === 'arian_trade_agency' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <ArianPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
            showPortraitCard={false}
          />
        </div>
      )}

      {!isEditing && company.id === 'siona_pharmacy' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <SionaPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
            showPortraitCard={false}
          />
        </div>
      )}

      {!isEditing && company.id === 'kota_manufacturing_units' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <ManufacturingPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
            managingPartnerPhotoUrl="/assets/aistudio/photo-3_536a281c.jpeg"
            showLeadershipCards={true}
          />
        </div>
      )}

      {!isEditing && company.id === 'kota_courier_service' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <CourierPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
            managingPartnerPhotoUrl="/assets/aistudio/photo-3_536a281c.jpeg"
            showLeadershipCards={true}
          />
        </div>
      )}

      {!isEditing && company.id === 'kota_fashion_design' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <FashionPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
            managingPartnerPhotoUrl="/assets/aistudio/photo-3_536a281c.jpeg"
            showLeadershipCards={true}
          />
        </div>
      )}

      {!isEditing && company.id === 'brick_industries' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <BrickPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
            managingPartnerPhotoUrl="/assets/aistudio/photo-3_536a281c.jpeg"
            showLeadershipCards={true}
          />
        </div>
      )}

      {!isEditing && company.id === 'kota_travel_agency' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <TravelAgencyPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
            managingPartnerPhotoUrl="/assets/aistudio/photo-3_536a281c.jpeg"
            showLeadershipCards={true}
          />
        </div>
      )}

      {!isEditing && company.id === 'kota_institute_of_health_and_medical_sciences' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <HealthMedicalPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
            showPresidentCard={false}
          />
        </div>
      )}

      {!isEditing && company.id === 'kota_gems_and_jewellery' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <GemsJewelleryPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
          />
        </div>
      )}

      {!isEditing && company.id === 'victoria_global_educational_society' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <VictoriaPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
          />
        </div>
      )}

      {!isEditing && company.id === 'kota_manpower_and_security' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <ManpowerPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
          />
        </div>
      )}

      {!isEditing && company.id === 'kota_leather_and_footwear' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <LeatherFootwearPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
          />
        </div>
      )}

      {!isEditing && company.id === 'kota_construction_and_infra' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <ConstructionInfraPublicDeclarationSection
            founderPhotoUrl={company.founder.photoUrl}
          />
        </div>
      )}

      {!isEditing && company.id === 'kota_food_court' && (
        <div className="mt-10 -mx-4 sm:-mx-6 lg:-mx-8">
          <FoodCourtFounderMessageSection
            founderPhotoUrl={company.founder.photoUrl}
          />
        </div>
      )}
    </div>
  );
};
