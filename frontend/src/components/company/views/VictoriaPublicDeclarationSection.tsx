import React, { useRef, useState } from 'react';
import { Printer, ArrowRight, UserCheck, GraduationCap } from 'lucide-react';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';

interface VictoriaPublicDeclarationSectionProps {
  founderPhotoUrl?: string;
  onExploreSchoolProject?: () => void;
  onExploreScholarships?: () => void;
  onNavigateAbout?: () => void;
}

const DEFAULT_VICTORIA_FOUNDER_PHOTO = '/assets/aistudio/sumathi_b7cd2671.jpeg';

export const VictoriaPublicDeclarationSection: React.FC<VictoriaPublicDeclarationSectionProps> = ({
  founderPhotoUrl,
  onExploreSchoolProject,
  onExploreScholarships,
  onNavigateAbout
}) => {
  const [founderImgFailed, setFounderImgFailed] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);

  const founderSrc = founderPhotoUrl?.trim() || DEFAULT_VICTORIA_FOUNDER_PHOTO;

  const handlePrint = () => {
    const el = articleRef.current;
    if (el) el.classList.add('agreement-print-unlocked');
    window.print();
    if (el) el.classList.remove('agreement-print-unlocked');
  };

  return (
    <section
      id="kota-victoria-declaration"
      aria-labelledby="kota-victoria-founder-message-heading"
      className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8"
    >
      {/* 1. FOUNDER MESSAGE SECTION — Mrs. Sumathi */}
      <div
        id="kota-victoria-founder-message"
        className="bg-[#FBF9F5] text-[#1C1917] border border-[#D6CEBE] rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="px-6 sm:px-10 lg:px-14 pt-7 pb-5 border-b border-[#E5DEC9] bg-[#F7F4EE] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0369A1] flex flex-wrap items-center gap-2">
              <span>Victoria Global Educational Society</span>
              <span aria-hidden="true">·</span>
              <span>Vision &amp; Leadership</span>
            </div>
            <h2
              id="kota-victoria-founder-message-heading"
              className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] font-serif-title"
            >
              FOUNDER MESSAGE
            </h2>
          </div>
          <div className="text-xs font-semibold text-[#0369A1] inline-flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-[#0369A1]" />
            <span>Quality Education · Skill Development · Social Welfare</span>
          </div>
        </div>

        <div className="px-6 sm:px-10 lg:px-14 py-8 sm:py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Founder Photo with Name & Designation Below */}
            <div className="md:col-span-4 flex justify-center">
              <figure className="w-full max-w-[270px] bg-white border border-[#D6CEBE] rounded-2xl p-5 text-center shadow-xs">
                <div className="w-44 h-48 sm:w-48 sm:h-52 mx-auto rounded-xl overflow-hidden border border-[#D6CEBE] bg-white flex items-center justify-center p-1">
                  {!founderImgFailed ? (
                    <img
                      src={founderSrc}
                      alt="Mrs. Sumathi — Founder, VICTORIA GLOBAL EDUCATIONAL SOCIETY"
                      referrerPolicy="no-referrer"
                      onError={() => setFounderImgFailed(true)}
                      className="w-full h-full object-contain bg-white"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#EBE6DF] text-[#0369A1]">
                      <UserCheck className="w-12 h-12 mb-1" />
                      <span className="text-xs font-semibold">Mrs. Sumathi</span>
                    </div>
                  )}
                </div>
                <figcaption className="mt-4 pt-3.5 border-t border-[#EBE6DF] space-y-1">
                  <div className="text-base sm:text-lg font-bold text-[#1C1917] font-serif-title">
                    Mrs. Sumathi
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0369A1] leading-relaxed">
                    Founder – VICTORIA GLOBAL EDUCATIONAL SOCIETY
                  </div>
                </figcaption>
              </figure>
            </div>

            {/* Founder Message Prose */}
            <div className="md:col-span-8 space-y-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#57534E]">
                Founder: Mrs. Sumathi
              </div>
              <blockquote className="py-5 border-y border-[#E5DEC9]">
                <p className="text-lg sm:text-xl lg:text-[22px] font-serif-title italic leading-[1.65] text-[#1C1917]">
                  &ldquo;My vision is to promote quality education and create opportunities for every individual to learn, grow, and achieve their goals. Through VICTORIA GLOBAL EDUCATIONAL SOCIETY, I aim to support educational development, skill development, community awareness, and social welfare. With dedication, transparency, and the support of Kota Group, I am committed to building a better future through education and service to society.&rdquo;
                </p>
              </blockquote>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
                <span className="font-semibold text-[#1C1917]">
                  Mrs. Sumathi · Founder – VICTORIA GLOBAL EDUCATIONAL SOCIETY
                </span>
                <span>Dedication · Transparency · Education &amp; Service</span>
              </div>
              <LeadershipVoicePlayer
                id="victoria-founder-sumathi-message"
                speakerName="Mrs. Sumathi"
                speakerRole="Founder · VICTORIA GLOBAL EDUCATIONAL SOCIETY"
                roleTone="founder"
                variant="editorial"
                messageText="My vision is to promote quality education and create opportunities for every individual to learn, grow, and achieve their goals. Through VICTORIA GLOBAL EDUCATIONAL SOCIETY, I aim to support educational development, skill development, community awareness, and social welfare. With dedication, transparency, and the support of Kota Group, I am committed to building a better future through education and service to society."
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. PUBLIC DECLARATION & JOURNEY — VICTORIA GLOBAL EDUCATIONAL SOCIETY */}
      <article
        ref={articleRef}
        aria-labelledby="kota-victoria-declaration-heading"
        className="bg-[#FBF9F5] text-[#1C1917] border border-[#D6CEBE] rounded-2xl shadow-lg overflow-hidden"
      >
        {/* Editorial Kicker & Header Bar */}
        <header className="px-6 sm:px-10 lg:px-14 pt-8 sm:pt-10 pb-6 border-b border-[#E5DEC9] bg-[#F7F4EE]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0369A1] flex flex-wrap items-center gap-2">
              <span>Public Declaration and Commitment</span>
              <span aria-hidden="true">·</span>
              <span>Victoria Global Educational Society</span>
              <span aria-hidden="true">·</span>
              <span>Kota Group &amp; KECT Ecosystem</span>
            </div>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1C1917] bg-white hover:bg-[#EBE6DF] border border-[#D6CEBE] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
            >
              <Printer className="w-3.5 h-3.5 text-[#0369A1]" />
              <span>Print Declaration</span>
            </button>
          </div>

          <h2
            id="kota-victoria-declaration-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1C1917] font-serif-title leading-tight max-w-4xl [text-wrap:balance]"
          >
            VICTORIA GLOBAL EDUCATIONAL SOCIETY
          </h2>
          <p className="mt-2 text-sm sm:text-base font-medium text-[#57534E]">
            Founder: Mrs. Sumathi <span aria-hidden="true">·</span> Educational Development – Social Responsibility – Independent Management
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
                    VICTORIA GLOBAL EDUCATIONAL SOCIETY
                  </dd>
                </div>
                <div className="pb-2.5 border-b border-[#E5DEC9]">
                  <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                    Founder
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold text-[#1C1917]">
                    Mrs. Sumathi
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
                    Independently Managed Registered Society
                  </dd>
                </div>
              </dl>

              {(onExploreSchoolProject || onExploreScholarships || onNavigateAbout) && (
                <div className="flex flex-col gap-2.5 pt-1">
                  {onExploreSchoolProject && (
                    <button
                      type="button"
                      onClick={onExploreSchoolProject}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0369A1] hover:bg-[#075985] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
                    >
                      <span>Victoria School Project</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {onExploreScholarships && (
                    <button
                      type="button"
                      onClick={onExploreScholarships}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
                    >
                      <span>Scholarship &amp; Student Assistance</span>
                    </button>
                  )}
                  {onNavigateAbout && (
                    <button
                      type="button"
                      onClick={onNavigateAbout}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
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
                id="victoria-founder-sumathi-declaration"
                speakerName="Mrs. Sumathi"
                speakerRole="Founder · VICTORIA GLOBAL EDUCATIONAL SOCIETY"
                roleTone="founder"
                variant="editorial"
                messageText="I, Mrs. Sumathi, established VICTORIA GLOBAL EDUCATIONAL SOCIETY with the encouragement and guidance of Mr. Kota Narasimha Murthy of Kota Educational and Charitable Trust. The society promotes educational development alongside social responsibility and public welfare. I commit to contributing 50 percent of the income generated to Kota Educational and Charitable Trust while managing the organization independently."
              />

              {/* My Journey */}
              <section className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-[#0369A1]">
                  My Journey – Educational Development with Social Responsibility
                </h3>
                <div className="space-y-4 text-[15px] sm:text-base leading-[1.8] text-[#292524]">
                  <p className="first-letter:text-4xl first-letter:font-serif-title first-letter:font-bold first-letter:text-[#0369A1] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
                    I, Mrs. Sumathi, approached Mr. Kota Narasimha Murthy, Founder of Kota Educational and Charitable Trust, seeking support and guidance for my livelihood and self-employment.
                  </p>
                  <p>
                    Understanding my circumstances, he personally encouraged me and extended his support and guidance to help me independently enter the field of education and establish an organization by utilizing the rights and opportunities provided by the Constitution of India.
                  </p>
                  <p>
                    With his encouragement, guidance and cooperation, I got the opportunity to establish my own organization under the name VICTORIA GLOBAL EDUCATIONAL SOCIETY and proceed with its registration.
                  </p>
                  <p>
                    In connection with the establishment of this organization, Mr. Kota Narasimha Murthy placed certain important conditions and social responsibilities before me, which I voluntarily agreed to accept.
                  </p>
                </div>
              </section>

              <hr className="border-[#E5DEC9]" />

              {/* Four Numbered Commitments */}
              <div className="space-y-8">
                {/* 1 */}
                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    1. Social Responsibility and Commitment to Service
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      VICTORIA GLOBAL EDUCATIONAL SOCIETY will not focus solely on organizational development but will also give importance to social responsibility and educational development.
                    </p>
                    <p>
                      I assure the people of India that I will extend my support, to the best of my ability, to poverty alleviation, unemployment reduction, employment generation, self-employment opportunities, educational development and other public welfare initiatives undertaken by Kota Educational and Charitable Trust with the cooperation of Kota Group.
                    </p>
                  </div>
                </section>

                {/* 2 */}
                <section className="bg-[#F7F4EE] border border-[#D6CEBE] rounded-xl p-5 sm:p-6 space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#14532D] font-serif-title">
                    2. Agreement to Contribute 50% of Income
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      I hereby express my voluntary consent and commitment to contribute <strong className="font-semibold text-[#1C1917]">50% of the income</strong> generated through VICTORIA GLOBAL EDUCATIONAL SOCIETY to Kota Educational and Charitable Trust.
                    </p>
                    <p>
                      Through these contributions, I intend to support the welfare of underprivileged people, create employment opportunities for unemployed individuals, promote educational opportunities and contribute to other social development activities.
                    </p>
                  </div>
                </section>

                {/* 3 */}
                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    3. Independent Ownership and Decision-Making Authority
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      Although Kota Educational and Charitable Trust and Kota Group have provided encouragement and support for establishing VICTORIA GLOBAL EDUCATIONAL SOCIETY, the ownership, internal affairs, financial transactions, organizational operations and administrative decisions of this organization shall remain under my independent authority, subject to its registered legal structure and applicable laws.
                    </p>
                    <p>
                      Neither Kota Educational and Charitable Trust nor Kota Group shall interfere in the day-to-day management or financial transactions of my organization.
                    </p>
                    <p>
                      I shall have the freedom to independently make decisions regarding the organization in accordance with applicable laws, registration requirements and governing rules.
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
                      If, in the future, due to personal reasons or unavoidable circumstances, I become unable to continue managing VICTORIA GLOBAL EDUCATIONAL SOCIETY, I will make appropriate arrangements for the transfer of management responsibilities to another suitably qualified Indian citizen, subject to the applicable laws, the society&apos;s registered bylaws and necessary approvals or consents.
                    </p>
                  </div>
                </section>
              </div>

              <hr className="border-[#E5DEC9]" />

              {/* Closing Assurance & Signature */}
              <section className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-[#0369A1]">
                  My Assurance to the People of India
                </h3>
                <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                  <p>
                    Respecting the trust placed in me and the encouragement and cooperation extended by Mr. Kota Narasimha Murthy, I will make every effort to develop VICTORIA GLOBAL EDUCATIONAL SOCIETY as an organization committed to educational development and social responsibility.
                  </p>
                  <p>
                    With the cooperation of Kota Group, I assure the people of India that I will contribute to the public welfare initiatives undertaken by Kota Educational and Charitable Trust and strive to ensure that the activities of this society benefit underprivileged people, unemployed individuals, students and those seeking educational and livelihood opportunities.
                  </p>
                  <p>
                    I sincerely request everyone to extend their support, cooperation and encouragement for the growth and development of this organization.
                  </p>
                </div>

                {/* Sign-Off Block */}
                <div className="mt-6 pt-6 border-t border-[#D6CEBE] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm italic text-[#57534E]">Thank You,</p>
                    <div className="text-xl font-bold text-[#1C1917] font-serif-title pt-1">
                      Mrs. Sumathi
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0369A1]">
                      Founder · VICTORIA GLOBAL EDUCATIONAL SOCIETY
                    </div>
                  </div>
                  <div className="text-xs font-medium text-[#57534E] sm:text-right">
                    Educational Development – Social Responsibility – Independent Management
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
