import React, { useState } from 'react';
import { ArrowRight, UserCheck, UtensilsCrossed } from 'lucide-react';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';

interface FoodCourtFounderMessageSectionProps {
  founderPhotoUrl?: string;
  onExploreMenu?: () => void;
  onExploreRegistrations?: () => void;
  onNavigateAbout?: () => void;
}

const DEFAULT_FOOD_COURT_FOUNDER_PHOTO = '/assets/aistudio/satya_a03bbbb7.jpeg';

export const FoodCourtFounderMessageSection: React.FC<FoodCourtFounderMessageSectionProps> = ({
  founderPhotoUrl,
  onExploreMenu,
  onExploreRegistrations,
  onNavigateAbout
}) => {
  const [founderImgFailed, setFounderImgFailed] = useState(false);

  const cleanedPhoto = founderPhotoUrl?.trim();
  const founderSrc =
    cleanedPhoto && !cleanedPhoto.includes('founder_kota_narasimha_murthy')
      ? cleanedPhoto
      : DEFAULT_FOOD_COURT_FOUNDER_PHOTO;

  return (
    <section
      id="kota-food-court-founder-message"
      aria-labelledby="kota-food-court-founder-message-heading"
      className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      <div className="bg-[#FBF9F5] text-[#1C1917] border border-[#D6CEBE] rounded-2xl shadow-lg overflow-hidden">
        <div className="px-6 sm:px-10 lg:px-14 pt-7 pb-5 border-b border-[#E5DEC9] bg-[#F7F4EE] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A3412] flex flex-wrap items-center gap-2">
              <span>Kota Food Court</span>
              <span aria-hidden="true">·</span>
              <span>Vision &amp; Leadership</span>
            </div>
            <h2
              id="kota-food-court-founder-message-heading"
              className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] font-serif-title"
            >
              FOUNDER MESSAGE
            </h2>
          </div>
          <div className="text-xs font-semibold text-[#9A3412] inline-flex items-center gap-1.5">
            <UtensilsCrossed className="w-4 h-4 text-[#C2410C]" />
            <span>Quality · Hygiene · Customer Satisfaction</span>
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
                      alt="Mrs. Satyavathi — Founder, KOTA FOOD COURT"
                      referrerPolicy="no-referrer"
                      onError={() => setFounderImgFailed(true)}
                      className="w-full h-full object-contain bg-white"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#EBE6DF] text-[#9A3412]">
                      <UserCheck className="w-12 h-12 mb-1" />
                      <span className="text-xs font-semibold">Mrs. Satyavathi</span>
                    </div>
                  )}
                </div>
                <figcaption className="mt-4 pt-3.5 border-t border-[#EBE6DF] space-y-1">
                  <div className="text-base sm:text-lg font-bold text-[#1C1917] font-serif-title">
                    Mrs. Satyavathi
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9A3412]">
                    Founder – KOTA FOOD COURT
                  </div>
                </figcaption>
              </figure>
            </div>

            {/* Founder Message Prose */}
            <div className="md:col-span-8 space-y-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#57534E]">
                Founder: Mrs. Satyavathi
              </div>
              <blockquote className="py-5 border-y border-[#E5DEC9]">
                <p className="text-lg sm:text-xl lg:text-[22px] font-serif-title italic leading-[1.65] text-[#1C1917]">
                  &ldquo;I started KOTA FOOD COURT with the vision of creating self-employment opportunities and providing quality food services to the public. With the support and guidance of Kota Group, I aim to develop this food business through hard work, dedication, quality, hygiene, and customer satisfaction. My goal is to build a successful business while contributing to employment generation and social development.&rdquo;
                </p>
              </blockquote>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
                <span className="font-semibold text-[#1C1917]">
                  Mrs. Satyavathi · Founder – KOTA FOOD COURT
                </span>
                <span>Self-Employment · Quality Food Services · Social Development</span>
              </div>

              <LeadershipVoicePlayer
                id="food-court-founder-satyavathi-message"
                speakerName="Mrs. Satyavathi"
                speakerRole="Founder · KOTA FOOD COURT"
                roleTone="founder"
                variant="editorial"
                messageText="I started KOTA FOOD COURT with the vision of creating self-employment opportunities and providing quality food services to the public. With the support and guidance of Kota Group, I aim to develop this food business through hard work, dedication, quality, hygiene, and customer satisfaction. My goal is to build a successful business while contributing to employment generation and social development."
              />

              {(onExploreMenu || onExploreRegistrations || onNavigateAbout) && (
                <div className="flex flex-wrap gap-2.5 pt-2">
                  {onExploreMenu && (
                    <button
                      type="button"
                      onClick={onExploreMenu}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
                    >
                      <span>Explore Food Court Menu</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {onExploreRegistrations && (
                    <button
                      type="button"
                      onClick={onExploreRegistrations}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
                    >
                      <span>Partner Registration Form</span>
                    </button>
                  )}
                  {onNavigateAbout && (
                    <button
                      type="button"
                      onClick={onNavigateAbout}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
                    >
                      <span>View About Us &amp; Leadership Profile</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
