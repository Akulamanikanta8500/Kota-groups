import React, { useRef, useState } from 'react';
import { Printer, ArrowRight, UserCheck, ShieldCheck } from 'lucide-react';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';

interface ManpowerPublicDeclarationSectionProps {
  founderPhotoUrl?: string;
  onExploreManpower?: () => void;
  onFreeApply?: () => void;
  onNavigateAbout?: () => void;
}

const DEFAULT_MANPOWER_FOUNDER_PHOTO = '/assets/aistudio/pavani_9c26ef85.jpeg';

export const ManpowerPublicDeclarationSection: React.FC<ManpowerPublicDeclarationSectionProps> = ({
  founderPhotoUrl,
  onExploreManpower,
  onFreeApply,
  onNavigateAbout
}) => {
  const [founderImgFailed, setFounderImgFailed] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);

  const founderSrc = founderPhotoUrl?.trim() || DEFAULT_MANPOWER_FOUNDER_PHOTO;

  const handlePrint = () => {
    const el = articleRef.current;
    if (el) el.classList.add('agreement-print-unlocked');
    window.print();
    if (el) el.classList.remove('agreement-print-unlocked');
  };

  return (
    <section
      id="kota-manpower-declaration"
      aria-labelledby="kota-manpower-founder-message-heading"
      className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8"
    >
      {/* 1. FOUNDER MESSAGE SECTION — Mrs. Pavani */}
      <div
        id="kota-manpower-founder-message"
        className="bg-[#FBF9F5] text-[#1C1917] border border-[#D6CEBE] rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="px-6 sm:px-10 lg:px-14 pt-7 pb-5 border-b border-[#E5DEC9] bg-[#F7F4EE] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1E3A8A] flex flex-wrap items-center gap-2">
              <span>Kota Manpower and Security Services</span>
              <span aria-hidden="true">·</span>
              <span>Vision &amp; Leadership</span>
            </div>
            <h2
              id="kota-manpower-founder-message-heading"
              className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] font-serif-title"
            >
              FOUNDER MESSAGE
            </h2>
          </div>
          <div className="text-xs font-semibold text-[#1E3A8A] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#1E40AF]" />
            <span>Reliability · Discipline · Employment Generation</span>
          </div>
        </div>

        <div className="px-6 sm:px-10 lg:px-14 py-8 sm:py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Founder Photo with Name & Designation Below */}
            <div className="md:col-span-4 flex justify-center">
              <figure className="w-full max-w-[260px] bg-white border border-[#D6CEBE] rounded-2xl p-5 text-center shadow-xs">
                <div className="w-44 h-48 sm:w-48 sm:h-52 mx-auto rounded-xl overflow-hidden border border-[#D6CEBE] bg-white flex items-center justify-center p-1">
                  {!founderImgFailed ? (
                    <img
                      src={founderSrc}
                      alt="Mrs. Pavani — Founder, KOTA MANPOWER AND SECURITY SERVICES"
                      referrerPolicy="no-referrer"
                      onError={() => setFounderImgFailed(true)}
                      className="w-full h-full object-contain bg-white"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#EBE6DF] text-[#1E3A8A]">
                      <UserCheck className="w-12 h-12 mb-1" />
                      <span className="text-xs font-semibold">Mrs. Pavani</span>
                    </div>
                  )}
                </div>
                <figcaption className="mt-4 pt-3.5 border-t border-[#EBE6DF] space-y-1">
                  <div className="text-base sm:text-lg font-bold text-[#1C1917] font-serif-title">
                    Mrs. Pavani
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1E3A8A]">
                    Founder – KOTA MANPOWER AND SECURITY SERVICES
                  </div>
                </figcaption>
              </figure>
            </div>

            {/* Founder Message Prose */}
            <div className="md:col-span-8 space-y-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#57534E]">
                Founder: Mrs. Pavani
              </div>
              <blockquote className="py-5 border-y border-[#E5DEC9]">
                <p className="text-lg sm:text-xl lg:text-[22px] font-serif-title italic leading-[1.65] text-[#1C1917]">
                  &ldquo;My vision is to develop KOTA MANPOWER AND SECURITY SERVICES as a trusted organization that provides reliable manpower and professional security services. I aim to create meaningful employment opportunities, support skilled and unskilled workers, and provide responsible workforce solutions to businesses and institutions. With dedication, discipline, transparency, and the support of Kota Group, I am committed to contributing to employment generation and social development.&rdquo;
                </p>
              </blockquote>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
                <span className="font-semibold text-[#1C1917]">
                  Mrs. Pavani · Founder – KOTA MANPOWER AND SECURITY SERVICES
                </span>
                <span>Dedication · Discipline · Transparency</span>
              </div>
              <LeadershipVoicePlayer
                id="manpower-founder-pavani-message"
                speakerName="Mrs. Pavani"
                speakerRole="Founder · KOTA MANPOWER AND SECURITY SERVICES"
                roleTone="founder"
                variant="editorial"
                messageText="My vision is to develop KOTA MANPOWER AND SECURITY SERVICES as a trusted organization that provides reliable manpower and professional security services. I aim to create meaningful employment opportunities, support skilled and unskilled workers, and provide responsible workforce solutions to businesses and institutions. With dedication, discipline, transparency, and the support of Kota Group, I am committed to contributing to employment generation and social development."
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. PUBLIC DECLARATION & BUSINESS JOURNEY — KOTA MANPOWER AND SECURITY SERVICES */}
      <article
        ref={articleRef}
        aria-labelledby="kota-manpower-declaration-heading"
        className="bg-[#FBF9F5] text-[#1C1917] border border-[#D6CEBE] rounded-2xl shadow-lg overflow-hidden"
      >
        {/* Editorial Kicker & Header Bar */}
        <header className="px-6 sm:px-10 lg:px-14 pt-8 sm:pt-10 pb-6 border-b border-[#E5DEC9] bg-[#F7F4EE]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1E3A8A] flex flex-wrap items-center gap-2">
              <span>Public Declaration and Commitment</span>
              <span aria-hidden="true">·</span>
              <span>Kota Manpower and Security Services</span>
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
            id="kota-manpower-declaration-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1C1917] font-serif-title leading-tight max-w-3xl [text-wrap:balance]"
          >
            KOTA MANPOWER AND SECURITY SERVICES
          </h2>
          <p className="mt-2 text-sm sm:text-base font-medium text-[#57534E]">
            Founder: Mrs. Pavani <span aria-hidden="true">·</span> Business Development – Social Responsibility – Independent Management
          </p>
        </header>

        {/* Main Asymmetric Two-Column Editorial Canvas */}
        <div className="px-6 sm:px-10 lg:px-14 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left / Margin Column: Institutional Summary & Quick Navigation */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              <dl className="bg-[#F7F4EE] border border-[#E5DEC9] rounded-xl p-5 space-y-3 text-xs">
                <div className="pb-2.5 border-b border-[#E5DEC9]">
                  <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                    Organization Name
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold text-[#1C1917]">
                    KOTA MANPOWER AND SECURITY SERVICES
                  </dd>
                </div>
                <div className="pb-2.5 border-b border-[#E5DEC9]">
                  <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                    Founder
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold text-[#1C1917]">
                    Mrs. Pavani
                  </dd>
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
                    50% of Income Contributed to KECT
                  </dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                    Governance Status
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-[#292524]">
                    Independent Ownership &amp; Management
                  </dd>
                </div>
              </dl>

              {(onExploreManpower || onFreeApply || onNavigateAbout) && (
                <div className="flex flex-col gap-2.5 pt-1">
                  {onExploreManpower && (
                    <button
                      type="button"
                      onClick={onExploreManpower}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1E3A8A] hover:bg-[#1E40AF] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                    >
                      <span>Explore 15 Categories &amp; Jobs</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {onFreeApply && (
                    <button
                      type="button"
                      onClick={onFreeApply}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                    >
                      <span>Free Apply Now</span>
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

            {/* Right / Main Editorial Prose Column */}
            <div className="lg:col-span-8 space-y-8">
              <LeadershipVoicePlayer
                id="manpower-founder-pavani-declaration"
                speakerName="Mrs. Pavani"
                speakerRole="Founder · KOTA MANPOWER AND SECURITY SERVICES"
                roleTone="founder"
                variant="editorial"
                messageText="I, Mrs. Pavani, established KOTA MANPOWER AND SECURITY SERVICES with the encouragement, guidance, and support of Mr. Kota Narasimha Murthy of Kota Educational and Charitable Trust. Alongside commercial workforce services, we support poverty alleviation and employment generation, and I voluntarily commit 50 percent of the income generated to Kota Educational and Charitable Trust while managing the business independently."
              />

              {/* My Business Journey */}
              <section className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-[#1E3A8A]">
                  My Business Journey – Self-Employment with Social Responsibility
                </h3>
                <div className="space-y-4 text-[15px] sm:text-base leading-[1.8] text-[#292524]">
                  <p className="first-letter:text-4xl first-letter:font-serif-title first-letter:font-bold first-letter:text-[#1E3A8A] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
                    I, Mrs. Pavani, approached Mr. Kota Narasimha Murthy, Founder of Kota Educational and Charitable Trust, seeking support and guidance for my livelihood and self-employment.
                  </p>
                  <p>
                    Understanding my circumstances, he personally encouraged me and extended his support and guidance to help me become an independent entrepreneur by utilizing the rights and opportunities provided by the Constitution of India.
                  </p>
                  <p>
                    With his encouragement, guidance and cooperation, I got the opportunity to establish my own business under the name KOTA MANPOWER AND SECURITY SERVICES and proceed with its registration.
                  </p>
                  <p>
                    In connection with the establishment of this business, Mr. Kota Narasimha Murthy placed certain important conditions and social responsibilities before me, which I voluntarily agreed to accept.
                  </p>
                </div>
              </section>

              <hr className="border-[#E5DEC9]" />

              {/* Four Commitments */}
              <div className="space-y-8">
                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    1. Social Responsibility and Commitment to Service
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      KOTA MANPOWER AND SECURITY SERVICES will not focus solely on business development but will also give importance to social responsibility.
                    </p>
                    <p>
                      I assure the people of India that I will extend my support, to the best of my ability, to poverty alleviation, unemployment reduction, employment generation, self-employment opportunities and other public welfare initiatives undertaken by Kota Educational and Charitable Trust with the cooperation of Kota Group.
                    </p>
                  </div>
                </section>

                <section className="bg-[#F7F4EE] border border-[#D6CEBE] rounded-xl p-5 sm:p-6 space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#14532D] font-serif-title">
                    2. Agreement to Contribute 50% of Business Income
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      I hereby express my voluntary consent and commitment to contribute <strong className="font-semibold text-[#1C1917]">50% of the income</strong> generated through KOTA MANPOWER AND SECURITY SERVICES to Kota Educational and Charitable Trust.
                    </p>
                    <p>
                      Through these contributions, I intend to support the welfare of underprivileged people, create employment opportunities for unemployed individuals and contribute to other social development activities.
                    </p>
                  </div>
                </section>

                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    3. Independent Ownership and Decision-Making Authority
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      Although Kota Educational and Charitable Trust and Kota Group have provided encouragement and support for establishing KOTA MANPOWER AND SECURITY SERVICES, the ownership, internal affairs, financial transactions, business operations and administrative decisions of this business shall remain entirely under my independent authority.
                    </p>
                    <p>
                      Neither Kota Educational and Charitable Trust nor Kota Group shall interfere in the day-to-day management or financial transactions of my business.
                    </p>
                    <p>
                      I shall have full freedom to independently make business-related decisions in accordance with applicable laws and regulations.
                    </p>
                  </div>
                </section>

                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    4. Transfer of Business Responsibilities in the Future
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      If, in the future, due to personal reasons or unavoidable circumstances, I become unable to continue managing KOTA MANPOWER AND SECURITY SERVICES, I will make appropriate arrangements to transfer the business management responsibilities to another suitably qualified Indian citizen.
                    </p>
                    <p>
                      Such a transfer shall be subject to applicable laws, registration requirements and all necessary approvals or consents.
                    </p>
                  </div>
                </section>
              </div>

              <hr className="border-[#E5DEC9]" />

              {/* Closing Assurance & Signature */}
              <section className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-[#1E3A8A]">
                  My Assurance to the People of India
                </h3>
                <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                  <p>
                    Respecting the trust placed in me and the encouragement and cooperation extended by Mr. Kota Narasimha Murthy, I will make every effort to develop KOTA MANPOWER AND SECURITY SERVICES as a socially responsible business enterprise alongside its commercial growth.
                  </p>
                  <p>
                    With the cooperation of Kota Group, I assure the people of India that I will contribute to the public welfare initiatives undertaken by Kota Educational and Charitable Trust and strive to ensure that my business activities benefit underprivileged people, unemployed individuals and those seeking livelihood opportunities.
                  </p>
                  <p>
                    I sincerely request everyone to extend their support, cooperation and encouragement for the growth and development of this business enterprise.
                  </p>
                </div>

                {/* Sign-Off Block */}
                <div className="mt-6 pt-6 border-t border-[#D6CEBE] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm italic text-[#57534E]">Thank You,</p>
                    <div className="text-xl font-bold text-[#1C1917] font-serif-title pt-1">
                      Mrs. Pavani
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E3A8A]">
                      Founder · KOTA MANPOWER AND SECURITY SERVICES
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
