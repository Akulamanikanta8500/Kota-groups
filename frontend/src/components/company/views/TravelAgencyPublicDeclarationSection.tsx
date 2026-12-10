import React, { useRef, useState } from 'react';
import { Printer, ArrowRight, UserCheck } from 'lucide-react';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';

interface TravelAgencyPublicDeclarationSectionProps {
  founderPhotoUrl?: string;
  managingPartnerPhotoUrl?: string;
  showLeadershipCards?: boolean;
  onBookTransport?: () => void;
  onTrackLive?: () => void;
  onNavigateAbout?: () => void;
}

const DEFAULT_TRAVEL_FOUNDER_PHOTO = '/assets/aistudio/ANDUGULA__KUMARI_fda47ae5.jpeg';

export const TravelAgencyPublicDeclarationSection: React.FC<TravelAgencyPublicDeclarationSectionProps> = ({
  founderPhotoUrl,
  showLeadershipCards = true,
  onBookTransport,
  onTrackLive,
  onNavigateAbout
}) => {
  const [founderImgFailed, setFounderImgFailed] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);

  const founderSrc = founderPhotoUrl?.trim() || DEFAULT_TRAVEL_FOUNDER_PHOTO;

  const handlePrint = () => {
    const el = articleRef.current;
    if (el) el.classList.add('agreement-print-unlocked');
    window.print();
    if (el) el.classList.remove('agreement-print-unlocked');
  };

  return (
    <section
      id="kota-travel-declaration"
      aria-labelledby="kota-travel-declaration-heading"
      className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      <article
        ref={articleRef}
        className="bg-[#FBF9F5] text-[#1C1917] border border-[#D6CEBE] rounded-2xl shadow-lg overflow-hidden"
      >
        {/* Editorial Kicker & Header Bar */}
        <header className="px-6 sm:px-10 lg:px-14 pt-8 sm:pt-10 pb-6 border-b border-[#E5DEC9] bg-[#F7F4EE]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1E3A8A] flex flex-wrap items-center gap-2">
              <span>Public Declaration and Commitment</span>
              <span aria-hidden="true">·</span>
              <span>Kota Travel Agency</span>
              <span aria-hidden="true">·</span>
              <span>Kota Group &amp; KECT Ecosystem</span>
            </div>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1C1917] bg-white hover:bg-[#EBE6DF] border border-[#D6CEBE] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
            >
              <Printer className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>Print Declaration</span>
            </button>
          </div>

          <h2
            id="kota-travel-declaration-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1C1917] font-serif-title leading-tight max-w-3xl [text-wrap:balance]"
          >
            KOTA TRAVEL AGENCY
          </h2>
          <p className="mt-2 text-sm sm:text-base font-medium text-[#57534E]">
            Founder: Mrs. Andugula Kumari <span aria-hidden="true">·</span> Business Development – Social Responsibility – Independent Management
          </p>
        </header>

        {/* Main Asymmetric Two-Column Editorial Canvas */}
        <div className="px-6 sm:px-10 lg:px-14 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left / Margin Column: FOUNDER & MANAGING PARTNER Original Photos + Institutional Summary */}
            {showLeadershipCards && (
              <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                <div className="grid grid-cols-1 gap-6">
                  {/* FOUNDER */}
                  <figure className="bg-white border border-[#D6CEBE] rounded-2xl p-6 text-center">
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E3A8A] pb-3 mb-4 border-b border-[#EBE6DF]">
                      FOUNDER
                    </h3>
                    <div className="w-44 h-52 sm:w-48 sm:h-56 mx-auto rounded-xl overflow-hidden border border-[#D6CEBE] bg-white flex items-center justify-center shadow-xs p-1">
                      {!founderImgFailed ? (
                        <img
                          src={founderSrc}
                          alt="Mrs. Andugula Kumari — Founder, KOTA TRAVEL AGENCY"
                          referrerPolicy="no-referrer"
                          onError={() => setFounderImgFailed(true)}
                          className="w-full h-full object-contain bg-white"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#EBE6DF] text-[#1E3A8A]">
                          <UserCheck className="w-12 h-12 mb-1" />
                          <span className="text-xs font-semibold">Mrs. Andugula Kumari</span>
                        </div>
                      )}
                    </div>
                    <figcaption className="mt-4 pt-4 border-t border-[#EBE6DF] space-y-1">
                      <div className="text-lg font-bold text-[#1C1917] font-serif-title">
                        Mrs. Andugula Kumari
                      </div>
                      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E3A8A]">
                        Founder · KOTA TRAVEL AGENCY
                      </div>
                      <p className="text-xs text-[#57534E] pt-1 leading-relaxed">
                        Business Development – Social Responsibility – Independent Management
                      </p>
                    </figcaption>
                  </figure>
                </div>

                {/* Institutional Summary */}
                <dl className="bg-[#F7F4EE] border border-[#E5DEC9] rounded-xl p-5 space-y-3 text-xs">
                  <div className="pb-2.5 border-b border-[#E5DEC9]">
                    <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                      Organization Name
                    </dt>
                    <dd className="mt-0.5 text-sm font-bold text-[#1C1917]">KOTA TRAVEL AGENCY</dd>
                  </div>
                  <div className="pb-2.5 border-b border-[#E5DEC9]">
                    <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                      Guidance &amp; Cooperation
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-[#292524]">
                      Mr. Kota Narasimha Murthy · Kota Educational and Charitable Trust &amp; Kota Group
                    </dd>
                  </div>
                  <div className="pb-2.5 border-b border-[#E5DEC9]">
                    <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                      Voluntary Trust Contribution
                    </dt>
                    <dd className="mt-0.5 text-sm font-bold text-[#14532D] tabular-nums">
                      50% of Income Donated to KECT
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                      Governance Status
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-[#292524]">
                      Independently Managed Business Entity
                    </dd>
                  </div>
                </dl>

                {(onBookTransport || onTrackLive || onNavigateAbout) && (
                  <div className="flex flex-col gap-2.5 pt-1">
                    {onBookTransport && (
                      <button
                        type="button"
                        onClick={onBookTransport}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1E3A8A] hover:bg-[#1E40AF] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                      >
                        <span>Book Transport &amp; Travel</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onTrackLive && (
                      <button
                        type="button"
                        onClick={onTrackLive}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                      >
                        <span>Live Fleet Tracker</span>
                      </button>
                    )}
                    {onNavigateAbout && (
                      <button
                        type="button"
                        onClick={onNavigateAbout}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                      >
                        <span>View About Us &amp; Leadership Profile</span>
                      </button>
                    )}
                  </div>
                )}
              </aside>
            )}

            {/* Right / Main Editorial Prose Column */}
            <div className={showLeadershipCards ? 'lg:col-span-8 space-y-8' : 'lg:col-span-12 max-w-3xl mx-auto space-y-8'}>
              <LeadershipVoicePlayer
                id="travel-declaration-founder-message"
                speakerName="Mrs. Andugula Kumari"
                speakerRole="Founder · KOTA TRAVEL AGENCY"
                roleTone="founder"
                variant="editorial"
                messageText="I, Mrs. Andugula Kumari, established KOTA TRAVEL AGENCY with the encouragement, guidance, and support of Mr. Kota Narasimha Murthy of Kota Educational and Charitable Trust. KOTA TRAVEL AGENCY operates with a commitment to both commercial development and social responsibility, supporting poverty alleviation, employment generation, and public welfare. I commit to donating 50 percent of the income generated through KOTA TRAVEL AGENCY to Kota Educational and Charitable Trust while retaining independent management authority."
              />

              {/* Opening Statement */}
              <section className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-[#1E3A8A]">
                  Declaration of Establishment
                </h3>
                <div className="space-y-4 text-[15px] sm:text-base leading-[1.8] text-[#292524]">
                  <p className="first-letter:text-4xl first-letter:font-serif-title first-letter:font-bold first-letter:text-[#1E3A8A] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
                    I, Mrs. Andugula Kumari, approached Mr. Kota Narasimha Murthy, Founder of Kota Educational and Charitable Trust, seeking support regarding my employment and livelihood. Understanding my circumstances, he personally encouraged and supported me to take an independent step into the business sector, exercising the freedoms and rights guaranteed under the Constitution of India.
                  </p>
                  <p>
                    With his encouragement, guidance and support, I was provided an opportunity to establish and register my business venture under the name KOTA TRAVEL AGENCY.
                  </p>
                  <p>
                    While supporting the establishment of this business, Mr. Kota Narasimha Murthy placed certain important conditions and social responsibilities before me, which I voluntarily agreed to accept.
                  </p>
                </div>
              </section>

              <hr className="border-[#E5DEC9]" />

              {/* Four Numbered Commitments */}
              <div className="space-y-8">
                {/* 1 */}
                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    1. Social Responsibility and Service Orientation
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      KOTA TRAVEL AGENCY shall operate not only with the objective of business development but also with a commitment to social responsibility.
                    </p>
                    <p>
                      I assure the people of India that I will, to the extent reasonably possible, participate in and support the poverty alleviation, unemployment reduction, employment generation, self-employment and other public welfare projects undertaken by Kota Educational and Charitable Trust, in cooperation with Kota Group.
                    </p>
                  </div>
                </section>

                {/* 2 */}
                <section className="bg-[#F7F4EE] border border-[#D6CEBE] rounded-xl p-5 sm:p-6 space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#14532D] font-serif-title">
                    2. Commitment to Donate 50% of Business Income
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      I hereby express my willingness and commitment to donate <strong className="font-semibold text-[#1C1917]">50% of the income</strong> generated through KOTA TRAVEL AGENCY to Kota Educational and Charitable Trust.
                    </p>
                    <p>
                      Through this contribution, I intend to support the Trust&apos;s initiatives for the welfare of underprivileged people, employment opportunities for unemployed individuals and other social development programmes.
                    </p>
                  </div>
                </section>

                {/* 3 */}
                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    3. Independent Management and Decision-Making Authority
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      Although Kota Educational and Charitable Trust and Kota Group have extended encouragement and support towards the establishment of KOTA TRAVEL AGENCY, the ownership, internal affairs, financial transactions, business operations and administrative decisions of this business shall remain under my independent authority.
                    </p>
                    <p>
                      Neither Kota Educational and Charitable Trust nor Kota Group shall interfere in the day-to-day management or financial transactions of the business.
                    </p>
                    <p>
                      I shall have the freedom to make decisions concerning the business independently and in accordance with applicable laws and regulations.
                    </p>
                  </div>
                </section>

                {/* 4 */}
                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    4. Transfer of Business Responsibilities in the Future
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      If, in the future, due to personal reasons or any other circumstances, I become unable to manage KOTA TRAVEL AGENCY, I will make suitable arrangements to transfer its responsibilities and management to an eligible citizen of India.
                    </p>
                    <p>
                      Any such transfer shall be subject to applicable laws, registration requirements and necessary approvals or consents.
                    </p>
                  </div>
                </section>
              </div>

              <hr className="border-[#E5DEC9]" />

              {/* Closing Assurance & Signature */}
              <section className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-[#1E3A8A]">
                  My Assurance to the Public
                </h3>
                <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                  <p>
                    Respecting the trust placed in me and the encouragement and support extended by Mr. Kota Narasimha Murthy, I will make every effort to develop KOTA TRAVEL AGENCY as a business committed to both commercial development and social responsibility.
                  </p>
                  <p>
                    With the cooperation of Kota Group, I assure the people of India that I will contribute to the public welfare initiatives undertaken by the Trust and work towards making my business activities beneficial to underprivileged people, unemployed individuals and those seeking employment opportunities.
                  </p>
                  <p>
                    I sincerely request the cooperation, support and encouragement of the public for the development of this business.
                  </p>
                </div>

                {/* Sign-Off Block */}
                <div className="mt-6 pt-6 border-t border-[#D6CEBE] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm italic text-[#57534E]">Thank you.</p>
                    <div className="text-xl font-bold text-[#1C1917] font-serif-title pt-1">
                      Mrs. Andugula Kumari
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E3A8A]">
                      Founder · KOTA TRAVEL AGENCY
                    </div>
                  </div>
                  <div className="text-xs font-medium text-[#57534E] sm:text-right">
                    Business Development – Social Responsibility – Independent Management
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
};
