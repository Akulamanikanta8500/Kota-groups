import React, { useRef, useState } from 'react';
import { Printer, ArrowRight, UserCheck } from 'lucide-react';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';

interface ArianPublicDeclarationSectionProps {
  founderPhotoUrl?: string;
  showPortraitCard?: boolean;
  onExploreMiniStore?: () => void;
  onNavigateAbout?: () => void;
}

const DEFAULT_FOUNDER_PHOTO = '/assets/aistudio/dl-1_dce62cdb.jpeg';

export const ArianPublicDeclarationSection: React.FC<ArianPublicDeclarationSectionProps> = ({
  founderPhotoUrl,
  showPortraitCard = true,
  onExploreMiniStore,
  onNavigateAbout
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);
  const portraitSrc = founderPhotoUrl?.trim() || DEFAULT_FOUNDER_PHOTO;

  const handlePrint = () => {
    const el = articleRef.current;
    if (el) el.classList.add('agreement-print-unlocked');
    window.print();
    if (el) el.classList.remove('agreement-print-unlocked');
  };

  return (
    <section
      id="arian-public-declaration"
      aria-labelledby="arian-declaration-heading"
      className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      <article
        ref={articleRef}
        className="bg-[#FBF9F5] text-[#1C1917] border border-[#D6CEBE] rounded-2xl shadow-lg overflow-hidden"
      >
        {/* Editorial Kicker & Header Bar */}
        <header className="px-6 sm:px-10 lg:px-14 pt-8 sm:pt-10 pb-6 border-b border-[#E5DEC9] bg-[#F7F4EE]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#78350F] flex flex-wrap items-center gap-2">
              <span>Public Declaration and Commitment</span>
              <span aria-hidden="true">·</span>
              <span>Arian Trade Agency</span>
              <span aria-hidden="true">·</span>
              <span>Kota Group &amp; KECT Ecosystem</span>
            </div>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1C1917] bg-white hover:bg-[#EBE6DF] border border-[#D6CEBE] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78350F]"
            >
              <Printer className="w-3.5 h-3.5 text-[#78350F]" />
              <span>Print Declaration</span>
            </button>
          </div>

          <h2
            id="arian-declaration-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1C1917] font-serif-title leading-tight max-w-3xl [text-wrap:balance]"
          >
            Public Declaration and Commitment
          </h2>
          <p className="mt-2 text-sm sm:text-base font-medium text-[#57534E]">
            ARIAN TRADE AGENCY <span aria-hidden="true">·</span> Founder: Mrs. K. Dhana Lakshmi
          </p>
        </header>

        {/* Main Asymmetric Two-Column Editorial Canvas */}
        <div className="px-6 sm:px-10 lg:px-14 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left / Margin Column: Founder Portrait & Key Institutional Summary */}
            {showPortraitCard && (
              <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                <figure className="bg-white border border-[#D6CEBE] rounded-2xl p-6 text-center">
                  <div className="w-44 h-44 sm:w-48 sm:h-48 mx-auto rounded-full overflow-hidden border border-[#D6CEBE] bg-white flex items-center justify-center shadow-sm">
                    {!imgFailed ? (
                      <img
                        src={portraitSrc}
                        alt="Mrs. K. Dhana Lakshmi — Founder, ARIAN TRADE AGENCY"
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-contain bg-white"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#EBE6DF] text-[#78350F]">
                        <UserCheck className="w-12 h-12 mb-1" />
                        <span className="text-xs font-semibold">K. Dhana Lakshmi</span>
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-4 pt-4 border-t border-[#EBE6DF] space-y-1">
                    <div className="text-lg font-bold text-[#1C1917] font-serif-title">
                      Mrs. K. Dhana Lakshmi
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#78350F]">
                      Founder · ARIAN TRADE AGENCY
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
                      Entity Name
                    </dt>
                    <dd className="mt-0.5 text-sm font-bold text-[#1C1917]">ARIAN TRADE AGENCY</dd>
                  </div>
                  <div className="pb-2.5 border-b border-[#E5DEC9]">
                    <dt className="uppercase tracking-[0.14em] text-[#78716C] font-semibold">
                      Mentorship &amp; Support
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
                      Independently Owned &amp; Managed Business Entity
                    </dd>
                  </div>
                </dl>

                {(onExploreMiniStore || onNavigateAbout) && (
                  <div className="flex flex-col gap-2.5 pt-1">
                    {onExploreMiniStore && (
                      <button
                        type="button"
                        onClick={onExploreMiniStore}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1C1917] hover:bg-[#292524] text-[#FBF9F5] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
                      >
                        <span>Explore Mini Departmental Stores</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onNavigateAbout && (
                      <button
                        type="button"
                        onClick={onNavigateAbout}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78350F]"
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
                id="arian-declaration-founder-message"
                speakerName="Mrs. K. Dhana Lakshmi"
                speakerRole="Founder · ARIAN TRADE AGENCY"
                roleTone="founder"
                variant="editorial"
                messageText="I, K. Dhana Lakshmi, would like to share my journey and the commitments behind the establishment of ARIAN TRADE AGENCY with the people of India. When I approached Mr. Kota Narasimha Murthy of Kota Educational and Charitable Trust seeking support regarding my employment opportunities, he personally understood my situation and encouraged me to take an independent step into the business sector. While extending his support, he emphasized social responsibility alongside business development. ARIAN TRADE AGENCY will give importance to social responsibility and public welfare, including poverty reduction, unemployment reduction, employment generation, and self-employment opportunities. I voluntarily agree to contribute 50 percent of the income generated through ARIAN TRADE AGENCY as a donation to Kota Educational and Charitable Trust, while functioning as an independently managed business entity."
              />

              {/* Opening Narrative */}
              <div className="space-y-4 text-[15px] sm:text-base leading-[1.8] text-[#292524]">
                <p className="first-letter:text-4xl first-letter:font-serif-title first-letter:font-bold first-letter:text-[#78350F] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
                  I, K. Dhana Lakshmi, would like to share my journey and the commitments behind the establishment of ARIAN TRADE AGENCY with the people of India.
                </p>
                <p>
                  When I approached Mr. Kota Narasimha Murthy of Kota Educational and Charitable Trust seeking support regarding my employment opportunities, he personally understood my situation and encouraged me to take an independent step into the business sector.
                </p>
                <p>
                  He guided and motivated me to exercise my constitutional right to pursue independent business activities and provided me with the opportunity and support to establish and register my own business entity, ARIAN TRADE AGENCY.
                </p>
                <p>
                  While extending his support for establishing this company, Mr. Kota Narasimha Murthy placed certain important conditions before me, emphasizing social responsibility alongside business development. I willingly accepted these commitments.
                </p>
              </div>

              <hr className="border-[#E5DEC9]" />

              {/* Four Numbered Commitments */}
              <div className="space-y-8">
                {/* 1 */}
                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    1. Social Responsibility Alongside Business
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      ARIAN TRADE AGENCY will not operate solely with a profit-oriented approach. Along with business development, the company will give importance to social responsibility and public welfare.
                    </p>
                    <p>
                      With the support of Kota Group, I will make sincere efforts to participate in and support the projects undertaken by Kota Educational and Charitable Trust, particularly those relating to poverty reduction, unemployment reduction, employment generation, self-employment opportunities, and rural and social development.
                    </p>
                    <p>
                      I assure the people of India that I will consider these projects as part of my social responsibility and work towards connecting business opportunities with social welfare.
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
                      I voluntarily agree to contribute <strong className="font-semibold text-[#1C1917]">50% of the income</strong> generated through ARIAN TRADE AGENCY as a donation to Kota Educational and Charitable Trust.
                    </p>
                    <p>
                      Through this contribution, I intend to support the Trust&apos;s charitable activities, including the welfare of economically disadvantaged people, employment opportunities for unemployed individuals, and other public welfare and development projects.
                    </p>
                  </div>
                </section>

                {/* 3 */}
                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    3. Independent Ownership and Management
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      Although Kota Educational and Charitable Trust and Kota Group have extended their guidance, encouragement, and support in establishing ARIAN TRADE AGENCY, the company will function as an independently managed business entity.
                    </p>
                    <p>
                      The ownership, internal administration, financial transactions, business operations, and management decisions of ARIAN TRADE AGENCY will remain under my independent authority and responsibility.
                    </p>
                    <p>
                      Neither Kota Educational and Charitable Trust nor Kota Group shall interfere in the company&apos;s internal administration, independent financial transactions, or routine business decisions.
                    </p>
                    <p>
                      I shall have the freedom to manage and develop the company according to my own decisions and business judgment, subject to applicable laws and regulations.
                    </p>
                  </div>
                </section>

                {/* 4 */}
                <section className="space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] font-serif-title">
                    4. Future Transfer of Management Responsibilities
                  </h3>
                  <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                    <p>
                      If, in the future, I become unable to manage ARIAN TRADE AGENCY due to personal circumstances or any other reason, I intend to make arrangements to transfer its management responsibilities to any eligible citizen of India.
                    </p>
                    <p>
                      Such a transfer will be carried out in accordance with applicable laws, registration requirements, and necessary legal procedures and approvals.
                    </p>
                  </div>
                </section>
              </div>

              <hr className="border-[#E5DEC9]" />

              {/* Closing Assurance & Signature */}
              <section className="space-y-4">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-[#78350F]">
                  My Assurance to the People of India
                </h3>
                <div className="space-y-3 text-[15px] leading-[1.78] text-[#292524]">
                  <p>
                    I sincerely value the trust, encouragement, guidance, and support extended to me by Mr. Kota Narasimha Murthy.
                  </p>
                  <p>
                    I assure the people of India that I will strive to develop ARIAN TRADE AGENCY as a socially responsible business organization, combining commercial development with a commitment to public welfare.
                  </p>
                  <p>
                    With the cooperation of Kota Group, I will make every possible effort to support the charitable and development projects of Kota Educational and Charitable Trust and create opportunities that benefit poor families, unemployed individuals, and people seeking self-employment.
                  </p>
                  <p>
                    I request the cooperation, encouragement, and support of all people in taking ARIAN TRADE AGENCY forward.
                  </p>
                </div>

                {/* Sign-Off Block */}
                <div className="mt-6 pt-6 border-t border-[#D6CEBE] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm italic text-[#57534E]">With sincere regards,</p>
                    <div className="text-xl font-bold text-[#1C1917] font-serif-title pt-1">
                      Mrs. K. Dhana Lakshmi
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#78350F]">
                      Founder · ARIAN TRADE AGENCY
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
