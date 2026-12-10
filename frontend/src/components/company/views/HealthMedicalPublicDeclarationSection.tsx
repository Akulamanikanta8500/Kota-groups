import React, { useRef, useState } from 'react';
import { Printer, ArrowRight, UserCheck, HeartPulse } from 'lucide-react';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';

interface HealthMedicalPublicDeclarationSectionProps {
  founderPhotoUrl?: string;
  showPresidentCard?: boolean;
  onExploreHospitalCare?: () => void;
  onExploreMedicalCamps?: () => void;
  onNavigateAbout?: () => void;
}

const FOUNDER_NARASIMHA_PHOTO = '/assets/aistudio/photo-3_536a281c.jpeg';
const DEFAULT_SOCIETY_PRESIDENT_PHOTO = '/assets/aistudio/priya_12228b4c.jpeg';

export const HealthMedicalPublicDeclarationSection: React.FC<HealthMedicalPublicDeclarationSectionProps> = ({
  founderPhotoUrl,
  showPresidentCard = true,
  onExploreHospitalCare,
  onExploreMedicalCamps,
  onNavigateAbout
}) => {
  const [narasimhaImgFailed, setNarasimhaImgFailed] = useState(false);
  const [presidentImgFailed, setPresidentImgFailed] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);

  const presidentSrc = founderPhotoUrl?.trim() || DEFAULT_SOCIETY_PRESIDENT_PHOTO;

  const handlePrint = () => {
    const el = articleRef.current;
    if (el) el.classList.add('agreement-print-unlocked');
    window.print();
    if (el) el.classList.remove('agreement-print-unlocked');
  };

  return (
    <section
      id="kota-health-medical-declaration"
      aria-labelledby="kota-health-founder-message-heading"
      className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8"
    >
      {/* 1. FOUNDER MESSAGE SECTION — Mr. Kota Narasimha Murthy */}
      <div
        id="kota-health-founder-message"
        className="bg-[#FBF9F5] text-[#1C1917] border border-[#D6CEBE] rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="px-6 sm:px-10 lg:px-14 pt-7 pb-5 border-b border-[#E5DEC9] bg-[#F7F4EE] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0F766E] flex flex-wrap items-center gap-2">
              <span>Kota Institute of Health and Medical Research Society</span>
              <span aria-hidden="true">·</span>
              <span>Vision &amp; Leadership</span>
            </div>
            <h2
              id="kota-health-founder-message-heading"
              className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] font-serif-title"
            >
              FOUNDER MESSAGE
            </h2>
          </div>
          <div className="text-xs font-semibold text-[#14532D] inline-flex items-center gap-1.5">
            <HeartPulse className="w-4 h-4 text-[#0F766E]" />
            <span>Accessible &amp; Affordable Healthcare for All</span>
          </div>
        </div>

        <div className="px-6 sm:px-10 lg:px-14 py-8 sm:py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Founder Photo with Name & Designation Below */}
            <div className="md:col-span-4 flex justify-center">
              <figure className="w-full max-w-[260px] bg-white border border-[#D6CEBE] rounded-2xl p-5 text-center shadow-xs">
                <div className="w-44 h-48 sm:w-48 sm:h-52 mx-auto rounded-xl overflow-hidden border border-[#D6CEBE] bg-white flex items-center justify-center p-1">
                  {!narasimhaImgFailed ? (
                    <img
                      src={FOUNDER_NARASIMHA_PHOTO}
                      alt="Mr. Kota Narasimha Murthy — Founder, Kota Group and Kota Educational and Charitable Trust"
                      referrerPolicy="no-referrer"
                      onError={() => setNarasimhaImgFailed(true)}
                      className="w-full h-full object-contain bg-white"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#EBE6DF] text-[#0F766E]">
                      <UserCheck className="w-12 h-12 mb-1" />
                      <span className="text-xs font-semibold">Mr. Kota Narasimha Murthy</span>
                    </div>
                  )}
                </div>
                <figcaption className="mt-4 pt-3.5 border-t border-[#EBE6DF] space-y-1">
                  <div className="text-base sm:text-lg font-bold text-[#1C1917] font-serif-title">
                    Mr. Kota Narasimha Murthy
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F766E]">
                    Founder
                  </div>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    Kota Group &amp; Kota Educational and Charitable Trust
                  </p>
                </figcaption>
              </figure>
            </div>

            {/* Founder Message Prose */}
            <div className="md:col-span-8 space-y-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#57534E]">
                Founder: Mr. Kota Narasimha Murthy
              </div>
              <blockquote className="py-5 border-y border-[#E5DEC9]">
                <p className="text-lg sm:text-xl lg:text-[22px] font-serif-title italic leading-[1.65] text-[#1C1917]">
                  &ldquo;Our vision is to make quality healthcare services accessible and affordable to every person, especially poor and underprivileged families. Through the Kota Institute of Health and Medical Research Society, we aim to promote healthcare awareness, medical services, health research, and community welfare. We are committed to building a healthier society through dedicated service, transparency, and social responsibility.&rdquo;
                </p>
              </blockquote>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
                <span className="font-semibold text-[#1C1917]">
                  Mr. Kota Narasimha Murthy · Founder
                </span>
                <span>Dedicated Service · Transparency · Social Responsibility</span>
              </div>
              <LeadershipVoicePlayer
                id="health-founder-narasimha-message"
                speakerName="Mr. Kota Narasimha Murthy"
                speakerRole="Founder · Kota Group & KECT"
                roleTone="founder"
                variant="editorial"
                messageText="Our vision is to make quality healthcare services accessible and affordable to every person, especially poor and underprivileged families. Through the Kota Institute of Health and Medical Research Society, we aim to promote healthcare awareness, medical services, health research, and community welfare. We are committed to building a healthier society through dedicated service, transparency, and social responsibility."
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. SOCIETY DECLARATION & FOUNDER & PRESIDENT STATEMENT — Mrs. Y. Priya Bhandavi */}
      <article
        ref={articleRef}
        aria-labelledby="kota-health-society-declaration-heading"
        className="bg-[#FBF9F5] text-[#1C1917] border border-[#D6CEBE] rounded-2xl shadow-lg overflow-hidden"
      >
        {/* Editorial Kicker & Header Bar */}
        <header className="px-6 sm:px-10 lg:px-14 pt-8 sm:pt-10 pb-6 border-b border-[#E5DEC9] bg-[#F7F4EE]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0F766E] flex flex-wrap items-center gap-2">
              <span>Public Declaration and Commitment</span>
              <span aria-hidden="true">·</span>
              <span>Healthcare &amp; Medical Research</span>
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
            id="kota-health-society-declaration-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1C1917] font-serif-title leading-tight max-w-4xl [text-wrap:balance]"
          >
            KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY
          </h2>
          <p className="mt-2 text-sm sm:text-base font-medium text-[#57534E]">
            Founder &amp; President: Mrs. Y. Priya Bhandavi <span aria-hidden="true">·</span> Social Service – Healthcare Development – Medical Research – Employment Generation – Independent Management
          </p>
        </header>

        {/* Main Asymmetric Two-Column Editorial Canvas */}
        <div className="px-6 sm:px-10 lg:px-14 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left / Margin Column: Founder & President Original Photo + Institutional Summary */}
            {showPresidentCard && (
              <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                <div className="grid grid-cols-1 gap-6">
                  <figure className="bg-white border border-[#D6CEBE] rounded-2xl p-6 text-center">
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0F766E] pb-3 mb-4 border-b border-[#EBE6DF]">
                      FOUNDER &amp; PRESIDENT
                    </h3>
                    <div className="w-44 h-52 sm:w-48 sm:h-56 mx-auto rounded-xl overflow-hidden border border-[#D6CEBE] bg-white flex items-center justify-center shadow-xs p-1">
                      {!presidentImgFailed ? (
                        <img
                          src={presidentSrc}
                          alt="Mrs. Y. Priya Bhandavi — Founder & President, KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY"
                          referrerPolicy="no-referrer"
                          onError={() => setPresidentImgFailed(true)}
                          className="w-full h-full object-contain bg-white"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#EBE6DF] text-[#0F766E]">
                          <UserCheck className="w-12 h-12 mb-1" />
                          <span className="text-xs font-semibold">Mrs. Y. Priya Bhandavi</span>
                        </div>
                      )}
                    </div>
                    <figcaption className="mt-4 pt-4 border-t border-[#EBE6DF] space-y-1">
                      <div className="text-lg font-bold text-[#1C1917] font-serif-title">
                        Mrs. Y. Priya Bhandavi
                      </div>
                      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F766E]">
                        Founder &amp; President
                      </div>
                      <p className="text-xs text-[#57534E] pt-1 leading-relaxed">
                        KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY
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
                    <dd className="mt-0.5 text-sm font-bold text-[#1C1917]">
                      KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY
                    </dd>
                  </div>
                  <div className="pb-2.5 border-b border-[#E5DEC9]">
                    <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                      Systems of Medicine
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-[#292524]">
                      Allopathy · Homeopathy · Ayurveda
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
                      50% of Income Donated to KECT
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                      Registration Status
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-[#292524]">
                      Registration / Approval details subject to verification.
                    </dd>
                  </div>
                </dl>

                {(onExploreHospitalCare || onExploreMedicalCamps || onNavigateAbout) && (
                  <div className="flex flex-col gap-2.5 pt-1">
                    {onExploreHospitalCare && (
                      <button
                        type="button"
                        onClick={onExploreHospitalCare}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                      >
                        <span>Hospital Care &amp; OPD Services</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onExploreMedicalCamps && (
                      <button
                        type="button"
                        onClick={onExploreMedicalCamps}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                      >
                        <span>Medical Camps &amp; Health Research</span>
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
            <div className={showPresidentCard ? 'lg:col-span-8 space-y-8' : 'lg:col-span-12 max-w-3xl mx-auto space-y-8'}>
              <LeadershipVoicePlayer
                id="health-president-priya-declaration"
                speakerName="Mrs. Y. Priya Bhandavi"
                speakerRole="Founder & President · KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY"
                roleTone="founder"
                variant="editorial"
                messageText="I, Mrs. Y. Priya Bhandavi, established the Kota Institute of Health and Medical Research Society with the encouragement, guidance, and support of Mr. Kota Narasimha Murthy of Kota Educational and Charitable Trust. Our hospital aims to provide free medical services to poor families, affordable healthcare for middle-income families, and services across Allopathy, Homeopathy, and Ayurveda. I commit to donating 50 percent of the income generated to Kota Educational and Charitable Trust while managing the Society independently."
              />

              {/* Opening Statement */}
              <section className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                  Introduction &amp; Establishment
                </h3>
                <div className="space-y-4 text-[15px] sm:text-base leading-[1.8] text-[#292524]">
                  <p className="first-letter:text-4xl first-letter:font-serif-title first-letter:font-bold first-letter:text-[#0F766E] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
                    I, Mrs. Y. Priya Bhandavi, approached Mr. Kota Narasimha Murthy, Founder of Kota Educational and Charitable Trust, seeking support regarding my employment and livelihood.
                  </p>
                  <p>
                    Understanding my circumstances, he personally encouraged and supported me to take an independent step into the institutional and social service sector, while exercising the rights and opportunities guaranteed under the Constitution of India.
                  </p>
                  <p>
                    With his encouragement, guidance and support, I received the opportunity to establish and legally register an organisation under the name KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY.
                  </p>
                  <p>
                    In supporting the establishment of this organisation, Mr. Kota Narasimha Murthy placed certain important conditions and social responsibilities before me, which I voluntarily agreed to accept.
                  </p>
                </div>
              </section>

              <hr className="border-[#E5DEC9]" />

              {/* Four Numbered Commitments */}
              <div className="space-y-8">
                {/* 1 */}
                <section className="space-y-4">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    1. Social Responsibility and Service Orientation
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY shall operate not merely with the objective of institutional development but also with a primary commitment to social service and public welfare.
                    </p>
                    <p>Furthermore, our hospital aims to provide:</p>
                    <ul className="space-y-2 pl-5 list-disc text-[#292524]">
                      <li>Free medical services to economically disadvantaged and poor families.</li>
                      <li>Medical services at highly affordable and reduced charges for middle-income families.</li>
                      <li>Medical services at regular applicable fees for other members of the public.</li>
                    </ul>
                    <p className="pt-1">
                      One of the special features of our hospital is the intention to provide medical services through three systems of medicine:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-1">
                      <div className="bg-white border border-[#D6CEBE] rounded-xl px-4 py-3 text-center">
                        <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F766E]">
                          System 01
                        </div>
                        <div className="mt-1 text-base font-bold text-[#1C1917] font-serif-title">
                          1. Allopathy
                        </div>
                      </div>
                      <div className="bg-white border border-[#D6CEBE] rounded-xl px-4 py-3 text-center">
                        <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F766E]">
                          System 02
                        </div>
                        <div className="mt-1 text-base font-bold text-[#1C1917] font-serif-title">
                          2. Homeopathy
                        </div>
                      </div>
                      <div className="bg-white border border-[#D6CEBE] rounded-xl px-4 py-3 text-center">
                        <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F766E]">
                          System 03
                        </div>
                        <div className="mt-1 text-base font-bold text-[#1C1917] font-serif-title">
                          3. Ayurveda
                        </div>
                      </div>
                    </div>
                    <p>
                      At the initial stage, patients will be provided an opportunity to understand the available treatment options and express their preference, subject to their informed consent, medical assessment, the advice of qualified medical practitioners, and the availability of legally authorized services.
                    </p>
                    <p>
                      Our objective is to respect patients&apos; choices while ensuring that appropriate medical guidance and safe treatment are provided.
                    </p>
                    <p>
                      I assure the people of India that, to the extent reasonably possible, I will support poverty alleviation, reduction of unemployment, employment generation, self-employment opportunities, healthcare services, medical research and other public welfare programmes undertaken by Kota Educational and Charitable Trust in cooperation with Kota Group.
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
                      I hereby express my consent and commitment to donate <strong className="font-semibold text-[#1C1917]">50% of the income</strong> generated through KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY to Kota Educational and Charitable Trust.
                    </p>
                    <p>
                      Through these contributions, I intend to support the welfare of underprivileged people, employment opportunities for unemployed individuals, medical and healthcare services, educational programmes and other social development initiatives.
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
                      Although Kota Educational and Charitable Trust and Kota Group have extended encouragement and support towards the establishment of KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY, the internal affairs, financial transactions, organizational operations and administrative decisions of this Society shall be managed independently in accordance with applicable laws, registration documents and governing regulations.
                    </p>
                    <p>
                      Neither Kota Educational and Charitable Trust nor Kota Group shall interfere in the day-to-day management or financial transactions of the Society.
                    </p>
                    <p>
                      As the Founder and President of the Society, I shall exercise my decision-making authority within the powers legally vested in me and in accordance with the applicable rules and regulations.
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
                      If, in the future, due to personal reasons or other unavoidable circumstances, I become unable to continue managing KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY, I will make suitable arrangements to entrust its management responsibilities to a suitably qualified person.
                    </p>
                    <p>
                      Any such appointment or transfer of responsibilities shall be subject to the Society&apos;s bylaws, registration requirements, applicable laws and all necessary approvals or consents.
                    </p>
                  </div>
                </section>
              </div>

              <hr className="border-[#E5DEC9]" />

              {/* Closing Assurance & Signature */}
              <section className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                  My Assurance to the Public
                </h3>
                <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                  <p>
                    Respecting the trust placed in me and the encouragement and support extended by Mr. Kota Narasimha Murthy, I will make every effort to develop KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY as an organisation dedicated to healthcare services, medical research, social development and public welfare.
                  </p>
                  <p>
                    With the cooperation of Kota Group, I assure the people of India that I will contribute to the public welfare initiatives undertaken by Kota Educational and Charitable Trust and work towards developing the Society&apos;s activities in ways that benefit underprivileged people, unemployed individuals and those in need of healthcare services.
                  </p>
                  <p>
                    I sincerely request the public to extend their cooperation, support and encouragement for the development of this Society.
                  </p>
                  <p className="font-medium text-[#1C1917]">Thank you.</p>
                </div>

                {/* Sign-Off Block */}
                <div className="mt-6 pt-6 border-t border-[#D6CEBE] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xl font-bold text-[#1C1917] font-serif-title">
                      Mrs. Y. Priya Bhandavi
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F766E]">
                      Founder &amp; President
                    </div>
                    <div className="text-xs font-semibold text-[#57534E]">
                      KOTA INSTITUTE OF HEALTH AND MEDICAL RESEARCH SOCIETY
                    </div>
                  </div>
                  <div className="sm:text-right space-y-1 max-w-sm">
                    <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
                      OUR GUIDING PRINCIPLES
                    </div>
                    <div className="text-xs font-medium text-[#57534E]">
                      Social Service – Healthcare Development – Medical Research – Employment Generation – Independent Management
                    </div>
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
