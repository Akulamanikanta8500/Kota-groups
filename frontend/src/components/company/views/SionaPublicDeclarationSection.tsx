import React, { useRef, useState } from 'react';
import { Printer, ArrowRight, UserCheck } from 'lucide-react';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';

interface SionaPublicDeclarationSectionProps {
  founderPhotoUrl?: string;
  showPortraitCard?: boolean;
  onExploreRegistrations?: () => void;
  onNavigateAbout?: () => void;
}

const DEFAULT_SIONA_FOUNDER_PHOTO = '/assets/aistudio/Dr.S.Radha_e751b6e6.jpeg';

export const SionaPublicDeclarationSection: React.FC<SionaPublicDeclarationSectionProps> = ({
  founderPhotoUrl,
  showPortraitCard = true,
  onExploreRegistrations,
  onNavigateAbout
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);
  const portraitSrc = founderPhotoUrl?.trim() || DEFAULT_SIONA_FOUNDER_PHOTO;

  const handlePrint = () => {
    const el = articleRef.current;
    if (el) el.classList.add('agreement-print-unlocked');
    window.print();
    if (el) el.classList.remove('agreement-print-unlocked');
  };

  return (
    <section
      id="siona-public-declaration"
      aria-labelledby="siona-declaration-heading"
      className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      <article
        ref={articleRef}
        className="bg-[#FBF9F5] text-[#1C1917] border border-[#D6CEBE] rounded-2xl shadow-lg overflow-hidden"
      >
        {/* Editorial Kicker & Header Bar */}
        <header className="px-6 sm:px-10 lg:px-14 pt-8 sm:pt-10 pb-6 border-b border-[#E5DEC9] bg-[#F7F4EE]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0F766E] flex flex-wrap items-center gap-2">
              <span>Public Declaration and Letter of Commitment</span>
              <span aria-hidden="true">·</span>
              <span>Siona Pharmacy</span>
              <span aria-hidden="true">·</span>
              <span>Kota Group &amp; KECT Ecosystem</span>
            </div>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1C1917] bg-white hover:bg-[#EBE6DF] border border-[#D6CEBE] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
            >
              <Printer className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>Print Declaration</span>
            </button>
          </div>

          <h2
            id="siona-declaration-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1C1917] font-serif-title leading-tight max-w-3xl [text-wrap:balance]"
          >
            Public Declaration and Letter of Commitment
          </h2>
          <p className="mt-2 text-sm sm:text-base font-medium text-[#57534E]">
            SIONA PHARMACY <span aria-hidden="true">·</span> Founder: Mrs. S. Radha
          </p>
        </header>

        {/* Main Asymmetric Two-Column Editorial Canvas */}
        <div className="px-6 sm:px-10 lg:px-14 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left / Margin Column: Founder Portrait & Key Institutional Summary */}
            {showPortraitCard && (
              <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                <figure className="bg-white border border-[#D6CEBE] rounded-2xl p-6 text-center">
                  <div className="w-44 h-52 sm:w-48 sm:h-56 mx-auto rounded-xl overflow-hidden border border-[#D6CEBE] bg-[#F7F4EE] flex items-center justify-center shadow-sm">
                    {!imgFailed ? (
                      <img
                        src={portraitSrc}
                        alt="Mrs. S. Radha — Founder, SIONA PHARMACY"
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#EBE6DF] text-[#0F766E]">
                        <UserCheck className="w-12 h-12 mb-1" />
                        <span className="text-xs font-semibold">Mrs. S. Radha</span>
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-4 pt-4 border-t border-[#EBE6DF] space-y-1">
                    <div className="text-lg font-bold text-[#1C1917] font-serif-title">
                      Mrs. S. Radha
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F766E]">
                      Founder · SIONA PHARMACY
                    </div>
                    <p className="text-xs text-[#57534E] pt-1 leading-relaxed">
                      Business Development – Social Responsibility – Independent Management
                    </p>
                  </figcaption>
                </figure>

                {/* Institutional Accession / Commitment Summary */}
                <dl className="bg-[#F7F4EE] border border-[#E5DEC9] rounded-xl p-5 space-y-3 text-xs">
                  <div className="pb-2.5 border-b border-[#E5DEC9]">
                    <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                      Organization Name
                    </dt>
                    <dd className="mt-0.5 text-sm font-bold text-[#1C1917]">SIONA PHARMACY</dd>
                  </div>
                  <div className="pb-2.5 border-b border-[#E5DEC9]">
                    <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                      Guidance &amp; Inspiration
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
                      Independently Managed Business Organization
                    </dd>
                  </div>
                </dl>

                {(onExploreRegistrations || onNavigateAbout) && (
                  <div className="flex flex-col gap-2.5 pt-1">
                    {onExploreRegistrations && (
                      <button
                        type="button"
                        onClick={onExploreRegistrations}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                      >
                        <span>Pharmacy Partner Registration</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onNavigateAbout && (
                      <button
                        type="button"
                        onClick={onNavigateAbout}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                      >
                        <span>View About Us &amp; Leadership Profile</span>
                      </button>
                    )}
                  </div>
                )}
              </aside>
            )}

            {/* Right / Main Editorial Prose Column */}
            <div className={showPortraitCard ? 'lg:col-span-8 space-y-8' : 'lg:col-span-12 max-w-3xl mx-auto space-y-8'}>
              <LeadershipVoicePlayer
                id="siona-declaration-founder-message"
                speakerName="Mrs. S. Radha"
                speakerRole="Founder · SIONA PHARMACY"
                roleTone="founder"
                variant="editorial"
                messageText="SIONA PHARMACY is established by Mrs. S. Radha with the objective of combining business development with social responsibility, inspired by the guidance and support of Mr. Kota Narasimha Murthy of Kota Educational and Charitable Trust. Along with business development, SIONA PHARMACY gives importance to social responsibility and public welfare, supporting projects for poverty reduction, unemployment reduction, employment generation, and self-employment opportunities. I express my willingness to contribute 50 percent of the income generated through SIONA PHARMACY to Kota Educational and Charitable Trust while functioning as an independently managed business organization."
              />

              {/* Introduction */}
              <section className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                  Introduction
                </h3>
                <div className="space-y-4 text-[15px] sm:text-base leading-[1.8] text-[#292524]">
                  <p className="first-letter:text-4xl first-letter:font-serif-title first-letter:font-bold first-letter:text-[#0F766E] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
                    SIONA PHARMACY is being established with the objective of combining business development with social responsibility.
                  </p>
                  <p>
                    The guidance, encouragement and support extended by Mr. Kota Narasimha Murthy, associated with Kota Educational and Charitable Trust, have provided inspiration to pursue independent business activities while recognizing the importance of contributing to society.
                  </p>
                  <p>
                    The principles and commitments outlined below reflect the social responsibility and independent management approach of SIONA PHARMACY.
                  </p>
                </div>
              </section>

              <hr className="border-[#E5DEC9]" />

              {/* Four Numbered Commitments */}
              <div className="space-y-8">
                {/* 1 */}
                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    1. Social Responsibility and Service-Oriented Approach
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      SIONA PHARMACY will not operate solely with a profit-oriented approach. Along with business development, the organization will give importance to social responsibility and public welfare.
                    </p>
                    <p>
                      With the cooperation of Kota Group, I assure the people of India that I will make sincere efforts to support and participate in the projects undertaken by Kota Educational and Charitable Trust, particularly those relating to poverty reduction, unemployment reduction, employment generation, self-employment opportunities and other public welfare initiatives.
                    </p>
                    <p>
                      I consider these activities an important part of my social responsibility and will strive to contribute through my business activities.
                    </p>
                  </div>
                </section>

                {/* 2 */}
                <section className="bg-[#F7F4EE] border border-[#D6CEBE] rounded-xl p-5 sm:p-6 space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#14532D] font-serif-title">
                    2. Commitment to Donate 50% of Income
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      I hereby express my willingness to contribute <strong className="font-semibold text-[#1C1917]">50% of the income</strong> generated through SIONA PHARMACY as a donation to Kota Educational and Charitable Trust.
                    </p>
                    <p>
                      Through this contribution, I intend to support the Trust&apos;s initiatives for the welfare of economically disadvantaged people, employment opportunities for unemployed individuals and other social development activities.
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
                      Although Kota Educational and Charitable Trust and Kota Group may provide guidance, encouragement and support, SIONA PHARMACY shall function as an independently managed business organization.
                    </p>
                    <p>
                      The ownership, internal affairs, financial transactions, business operations and administrative decisions of SIONA PHARMACY shall remain under my independent authority and responsibility.
                    </p>
                    <p>
                      Neither Kota Educational and Charitable Trust nor Kota Group shall interfere in the internal administration, independent financial transactions or routine business decisions of the organization.
                    </p>
                    <p>
                      I shall have the freedom to make business and administrative decisions independently, subject to applicable laws, regulations and statutory requirements.
                    </p>
                  </div>
                </section>

                {/* 4 */}
                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    4. Transfer of Management Responsibilities in the Future
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      If, in the future, I become unable to manage SIONA PHARMACY due to personal circumstances or any other reason, I will make arrangements to transfer its management responsibilities to any eligible citizen of India.
                    </p>
                    <p>
                      Such a transfer shall be subject to applicable laws, business registration requirements and necessary legal approvals and procedures.
                    </p>
                  </div>
                </section>
              </div>

              <hr className="border-[#E5DEC9]" />

              {/* Closing Assurance & Signature */}
              <section className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                  My Assurance to the People of India
                </h3>
                <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                  <p>
                    I sincerely value the trust, encouragement, guidance and support extended by Mr. Kota Narasimha Murthy.
                  </p>
                  <p>
                    I assure the people of India that I will strive to develop SIONA PHARMACY as a socially responsible business organization, combining business growth with a commitment to public welfare.
                  </p>
                  <p>
                    With the cooperation of Kota Group, I will make sincere efforts to support the public welfare initiatives of Kota Educational and Charitable Trust and contribute towards creating opportunities for economically disadvantaged people, unemployed individuals and those seeking self-employment.
                  </p>
                  <p>
                    I sincerely request the cooperation, encouragement and support of everyone in developing SIONA PHARMACY.
                  </p>
                </div>

                {/* Sign-Off Block */}
                <div className="mt-6 pt-6 border-t border-[#D6CEBE] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm italic text-[#57534E]">With sincere regards,</p>
                    <div className="text-xl font-bold text-[#1C1917] font-serif-title pt-1">
                      Mrs. S. Radha
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F766E]">
                      Founder · SIONA PHARMACY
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
