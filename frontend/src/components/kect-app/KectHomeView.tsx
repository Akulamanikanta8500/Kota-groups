import React, { useState } from 'react';
import {
  HeartHandshake,
  Award,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  BookOpen,
  Briefcase,
  Users,
  Image as ImageIcon,
  FileCheck,
  MapPin,
  MessageSquare,
  Sparkles,
  CheckCircle2,
  Phone,
  Mail,
  Building2,
  School,
  Pill,
  Car
} from 'lucide-react';
import { LeadershipVoicePlayer } from '../accessibility/LeadershipVoicePlayer';

interface KectHomeViewProps {
  onNavigateTab: (tab: string) => void;
}

export const KectHomeView: React.FC<KectHomeViewProps> = ({ onNavigateTab }) => {
  const [expandedSection, setExpandedSection] = useState<number | null>(1);

  const toggleSection = (num: number) => {
    setExpandedSection(expandedSection === num ? null : num);
  };

  const journeySections = [
    {
      num: 1,
      title: 'From Social Service to Building an Integrated System',
      content: `From my student days, I have had a strong interest in social service. I had the opportunity to visit many places and closely observe the living conditions of poor families in rural areas.

My family background and the financial inequalities and various challenges I personally experienced helped me understand the difficulties faced by underprivileged people more deeply. In particular, I witnessed the mental distress experienced by poor rural families when someone fell ill and they lacked access to proper medical facilities and the financial means to obtain treatment.

While studying the fundamental principles of the Indian Constitution, including equality, liberty and social justice, I developed a strong belief that every citizen should have equal opportunities to access the nation's wealth and the benefits of its development.

Although governments implement various programs to eradicate poverty, I felt that there was a need for a comprehensive system that could assess the actual living conditions of underprivileged rural families and provide permanent solutions according to their needs.

With the determination to find lasting solutions rather than providing temporary assistance, I began interacting with people from different sections of society from an early age. I personally spoke with poor families, government employees, businesspeople, wealthy individuals and even people living on the streets to understand their opinions, ideas, problems and needs.

By bringing together the experiences, opinions and ideas collected from different sections of society, I made an effort to develop a comprehensive report on poverty eradication and overall social development.`
    },
    {
      num: 2,
      title: '2008 – The Establishment of KOTA EDUCATION AND CHARITABLE TRUST',
      content: `With the determination to turn these long-term ideas into reality, I established and registered KOTA EDUCATION AND CHARITABLE TRUST (KECT) in 2008.

This was not merely the establishment of a charitable organisation. It was the first step towards achieving my vision of reducing economic inequalities and providing underprivileged families with dignified opportunities through education, healthcare, employment, self-employment and rural development.

As I worked towards expanding service activities across various districts, I visited many places and established connections with businesspeople, social workers and individuals from different professional backgrounds.`
    },
    {
      num: 3,
      title: 'Mobilizing Resources for Poverty Eradication – A New Vision',
      content: `My objective was clear: not merely to identify poverty, but to understand its root causes and build an integrated system through which every family could achieve economic self-sufficiency.

However, I realized that achieving such a large objective would require financial resources, human resources and effective business management systems. Therefore, I began focusing on how these resources could be organized.

For this purpose, I met people from various business sectors and studied business management, training programs, discussions with experienced professionals, investment mobilization and supply chain systems.

During this process, I received certain concerning information that raised questions in my mind about the future of voluntary organizations, the independence of the social service sector, and political and other institutional influences.

These developments made me realize the importance of giving greater attention to the protection of the Indian Constitution, democratic values and the independence of social service organizations.

I strongly believed that citizens have an important role in protecting society and the constitutional democratic system. I also concluded that ideas alone would not be sufficient; an economically self-sustaining public system would be necessary.`
    },
    {
      num: 4,
      title: '2014 – Launch of the Mini Departmental Stores Project at the National Level',
      content: `I selected the Mini Departmental Stores Project as a major platform with two primary objectives:
- Providing self-employment opportunities to unemployed people.
- Supplying essential daily-use products to poor families at affordable prices.

I believed that establishing Mini Departmental Stores within every Gram Panchayat would create local self-employment opportunities while making quality essential goods available to rural communities at affordable prices.

With this determination, I initiated the project at the national level in 2014.

I paid special attention to the procurement of goods, materials, supply systems and business partnerships required for operating the stores.

I held meetings with representatives of several major business organizations and explained my personal integrity, commitment and business development plans. I built their confidence by explaining how our system could also create business development opportunities for their organizations.

Through these discussions, I was able to convince them to supply goods on a credit basis.

In this way, I initiated the Mini Departmental Stores system through business partnerships, mutual trust and credit-based supply arrangements, without requiring a large initial investment.`
    },
    {
      num: 5,
      title: 'Pilot Project Activities Across 18 States',
      content: `With the intention of fulfilling the commitments made to people, I initiated steps to establish Mini Departmental Stores as a pilot project across 18 states.

My objective was to provide self-employment opportunities to unemployed people while making essential daily-use products available to rural communities at affordable prices.

Subsequently, steps were also taken to initiate projects in different regions under local leadership.

At the same time, I announced several other projects in different sectors after receiving cooperation, partnership commitments and assurances from various individuals.`
    },
    {
      num: 6,
      title: '2018 – Establishment of ALL INDIANS PARTY (AIP)',
      content: `As the projects expanded, I gradually realized that managing such extensive programs entirely through a private organization would be difficult.

Since these initiatives were intended to benefit society, I felt that their expansion required government cooperation, public participation and policy-level support.

With the blessings, support and encouragement of many lakhs of Indians who appreciated my initiatives and their objectives, I launched ALL INDIANS PARTY (AIP) in 2018 at a large public gathering in the Richer region of Karnataka.

The primary purpose behind this decision was to create a wider platform for social service, employment generation, poverty eradication, rural development and the promotion of constitutional democratic values.`
    },
    {
      num: 7,
      title: 'Organizational Challenges – Steps towards Transparency',
      content: `During the expansion of these activities, I received information about certain attempts by individuals to damage the reputation of the organization.

Certain allegations relating to corrupt activities and attempts to damage my public reputation also came to my attention.

In 2018, I instructed the respective state units to submit complete organizational records to the Head Office. During the examination of these records, certain matters relating to allegations of corruption against some individuals came to my attention.

With the objective of maintaining transparency, discipline and responsible administration within the organization, I removed the concerned individuals from their organizational responsibilities and issued appropriate warnings.

In my experience, some individuals who were dissatisfied with these decisions subsequently created difficulties for me and the organization.`
    },
    {
      num: 8,
      title: 'March 2020 – An Unexpected Crisis Due to the COVID-19 Lockdown',
      content: `I had planned to launch Mini Departmental Stores on a large scale on 25 March 2020.

I hoped that this initiative would provide self-employment opportunities to many unemployed people and bring benefits to thousands of families.

I completed the necessary preparations and sent invitations to District Collectors and Superintendents of Police, inviting them to attend as Chief Guests.

However, the nationwide Janata Curfew on 22 March 2020, followed by the nationwide lockdown beginning on 25 March 2020 due to the COVID-19 pandemic, created an unexpected crisis for all our projects.

These developments had a severe impact on Kota Group's business operations and resulted in an unforeseen financial crisis.

I faced several challenges, including continuing projects for which preparations had already been completed, fulfilling commitments made to business partners and protecting employment opportunities.`
    },
    {
      num: 9,
      title: 'Facing Legal and Financial Challenges',
      content: `While exploring ways to recover from the COVID-19 crisis, I encountered legal difficulties and situations which, in my view, involved false cases filed against me by certain individuals who had previously been removed from the organization.

As a result, the financial burden increased further. I had to deal with legal challenges while simultaneously protecting the organization, its objectives and the systems that had already been initiated.

Nevertheless, I did not abandon my vision.

With a firm determination to implement projects that would contribute to more extensive and integrated development than those announced in 2014, I began preparing new plans.

I focused on mobilizing financial resources, exploring loan opportunities, developing business partnerships and making arrangements for implementing new projects.`
    },
    {
      num: 10,
      title: 'Moving Forward with a Renewed Commitment',
      content: `The experiences, achievements, failures, financial crises and organizational challenges I encountered throughout this journey have taught me many valuable lessons.

However, my primary objective has never changed.

My key objectives remain:
- Providing self-employment opportunities to unemployed people.
- Making essential daily-use products available to poor families at affordable prices.
- Expanding opportunities in education, healthcare and employment in rural areas.
- Building a system that enables every family to achieve economic self-sufficiency.
- Increasing public participation in social and economic development across the country.
- Respecting the values of the Indian Constitution, equality, social justice and democracy.

I am preparing to come forward once again with broader plans and larger projects than those announced in the past.

I express my heartfelt gratitude to everyone who has blessed, encouraged and supported me throughout this long journey.

My aspiration is to transform what began as an individual's vision into an integrated system that benefits every family in society.

I sincerely seek your continued cooperation, blessings and participation in achieving this goal.

Kota Narasimha Murthy
Founder – KOTA EDUCATION AND CHARITABLE TRUST (KECT)
Founder – KOTA GROUP
Founder – ALL INDIANS PARTY (AIP)`
    },
    {
      num: 11,
      title: 'A New Vision – Skill Development Training Centers and Manufacturing Centers',
      content: `Creating Employment and Providing Essential Goods to Poor Families at Affordable Prices.

While implementing the Mini Departmental Stores Project, I identified an important challenge.
The goods required for these stores had to be purchased from major corporate companies and other large business organizations. Moreover, because goods were often procured on a credit basis, their purchase prices were sometimes relatively high. This also increased the operational costs of the stores.

I began exploring ways to prevent these additional costs from directly affecting ordinary consumers and to make essential goods available to poor families at even more affordable prices.

Why should products manufactured in India become expensive for Indian consumers?
India has the capacity, human resources and raw materials required to manufacture many essential products within the country.

However, between manufacturing and the final consumer, several intermediaries, transportation expenses, distribution costs and business margins are added, increasing the final selling price.

This places an additional financial burden on poor and middle-class families. On one side, there is unemployment; on the other, the rising cost of essential goods. I became determined to develop a system that could address both these problems simultaneously.

Manufacturing Centers at Every Mandal Headquarters:
To create employment opportunities for trained individuals, I developed a plan to establish manufacturing centers at every Mandal Headquarters.
These centers would use locally available resources, suitable machinery, raw materials and trained human resources to manufacture essential daily-use products.

Through this initiative:
- Trained individuals could find employment locally.
- Unemployed people could access self-employment opportunities.
- Small-scale manufacturing industries could develop in rural areas.
- Locally manufactured products could have an assured market.
- The rural economy could become stronger.`
    },
    {
      num: 12,
      title: 'From Training to Manufacturing – From Manufacturing to Affordable Supply',
      content: `My primary objective in this project is not merely to provide training to unemployed people or establish manufacturing centers. It is to create an integrated system that provides employment opportunities in manufacturing to trained individuals and ensures a market for every product they manufacture.

With this objective, I have developed a plan to provide employment and self-employment opportunities to candidates trained at the Skill Development Training Centers proposed by Kota Group through manufacturing centers that Kota Group plans to establish.

I intend to establish a system under which every product manufactured at these centers will be purchased through the Kota Group-affiliated Trading Division.

Subsequently, the products purchased by the Trading Division will be supplied to rural Mini Departmental Stores operating under the Kota Group network.

Benefits of This System:
1. Employment for Unemployed People
2. Market Access for Manufacturers
3. Employment Opportunities in Rural Areas
4. Affordable Prices for Poor Families
5. Subsidized Pricing Policy for eligible BPL households.

My Primary Commitment:
Training – Manufacturing – Purchasing – Supply – Retail – Public Benefit.
By connecting these six stages, I aim to expand employment opportunities across India and build an economically self-sustaining system that contributes to poverty eradication.`
    },
    {
      num: 13,
      title: 'Personal Trust Was My First Investment',
      content: `One important principle I have always believed in throughout my life is that discipline, ethics, honesty, commitment and the ability to earn the trust of others are among a person's greatest forms of capital.

Through my experience in business, I learned that money is not the only form of investment. Mutual trust, reliability and the ability to honor one's commitments are also extremely valuable investments.

When I started the Mini Departmental Stores Project, I studied several small and medium-sized companies manufacturing different products in the market.

I observed that some companies had the ability to manufacture quality products but were facing business difficulties because they lacked proper marketing systems and could not take their products to a wider market.

With the intention of encouraging such manufacturing organizations, I personally approached them and made a commitment:
"You focus on manufacturing quality products. I will support the development of your business and take responsibility for creating a market for the products you manufacture."

By placing my personal credibility, honesty and business commitment as my investment, I gained their confidence. I began procuring goods from them on a credit basis and supplying those products to our Mini Departmental Stores.

If we are putting so much effort into developing other companies, why shouldn't we establish the same manufacturing system ourselves?
This idea eventually led me towards establishing Skill Development Training Centers and their associated manufacturing centers.

Kota Narasimha Murthy
Founder – KOTA EDUCATION AND CHARITABLE TRUST (KECT)
Founder – KOTA GROUP`
    }
  ];

  return (
    <div className="space-y-6 pb-20 text-[#fdf6ec]">
      {/* Top Mobile Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#3d2318] via-[#2b1810] to-[#1c0d06] p-5 border border-[#ca8a04]/40 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          {/* Official KECT Logo & Founder Photo Badges */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-1 border-2 border-[#fde047] shadow-lg flex items-center justify-center overflow-hidden">
              <img
                src="/assets/aistudio/kect_logo_dcfa81a4.jpeg"
                alt="KECT India Logo"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-900 border-2 border-[#ca8a04] shadow-lg overflow-hidden shrink-0">
              <img
                src="/assets/tiles/founder_kota_narasimha_murthy.jpg"
                alt="Founder Sri Kota Narasimha Murthy"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <div className="flex-1 text-center sm:text-left space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#fde047] text-[#2b1810] text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-[#2b1810]" />
              <span>Official KECT INDIA App · Estd. 2008</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white font-display tracking-tight">
              KECT INDIA
            </h1>
            <p className="text-xs text-[#fde047] font-semibold">
              Kota Education &amp; Charitable Trust (Reg. No. 176/2008) · Common Founder: Sri Kota Narasimha Murthy
            </p>
            <p className="text-[11px] text-amber-100/80 leading-relaxed max-w-xl">
              Independent Public Charitable Trust retaining its own Trust registration, leadership, management, 15 welfare projects, and isolated database (kect_india.db) — separate from KOTA GROUP INDIA (Reg. No. 29/2017) and all Business Circles.
            </p>
          </div>
        </div>

        {/* Quick Access Grid Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-5 border-t border-[#ca8a04]/30 mt-4">
          <button
            onClick={() => onNavigateTab('projects')}
            className="p-2.5 rounded-xl bg-[#4a2b1d] hover:bg-[#5c3523] text-left transition-colors flex items-center gap-2 border border-[#ca8a04]/30 cursor-pointer shadow-xs"
          >
            <Briefcase className="w-4 h-4 text-[#fde047] shrink-0" />
            <div className="truncate">
              <span className="block text-xs font-black text-white truncate">15 Projects</span>
              <span className="text-[10px] text-amber-200">Activities</span>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('registrations')}
            className="p-2.5 rounded-xl bg-[#4a2b1d] hover:bg-[#5c3523] text-left transition-colors flex items-center gap-2 border border-[#ca8a04]/30 cursor-pointer shadow-xs"
          >
            <FileCheck className="w-4 h-4 text-[#fde047] shrink-0" />
            <div className="truncate">
              <span className="block text-xs font-black text-white truncate">Apply Online</span>
              <span className="text-[10px] text-amber-200">ID Cards</span>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('team')}
            className="p-2.5 rounded-xl bg-[#4a2b1d] hover:bg-[#5c3523] text-left transition-colors flex items-center gap-2 border border-[#ca8a04]/30 cursor-pointer shadow-xs"
          >
            <Users className="w-4 h-4 text-[#fde047] shrink-0" />
            <div className="truncate">
              <span className="block text-xs font-black text-white truncate">Our Team</span>
              <span className="text-[10px] text-amber-200">20 Committees</span>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('chat')}
            className="p-2.5 rounded-xl bg-[#4a2b1d] hover:bg-[#5c3523] text-left transition-colors flex items-center gap-2 border border-[#ca8a04]/30 cursor-pointer shadow-xs"
          >
            <MessageSquare className="w-4 h-4 text-[#fde047] shrink-0" />
            <div className="truncate">
              <span className="block text-xs font-black text-white truncate">Chat Network</span>
              <span className="text-[10px] text-amber-200">Conferences</span>
            </div>
          </button>
        </div>
      </div>

      {/* Main KECT Image & Trust Profile */}
      <div className="rounded-2xl overflow-hidden bg-[#361e14] border border-[#ca8a04]/40 shadow-lg">
        <div className="relative aspect-16/7 bg-slate-950 overflow-hidden">
          <img
            src="/assets/tiles/kota_education_and_charitable_trust.jpg"
            alt="KECT India Main Banner"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#23120b] via-black/40 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-black uppercase text-[#fde047] tracking-wider block">
                Grassroots Humanitarian Network
              </span>
              <h2 className="text-base sm:text-lg font-black text-white">
                Connecting Hearts, Building Futures Globally
              </h2>
            </div>
            <span className="text-xs bg-[#fde047] text-[#2b1810] font-black px-2.5 py-1 rounded-lg">
              KECT INDIA
            </span>
          </div>
        </div>
      </div>

      {/* Chairman Profile Card */}
      <div className="bg-[#361e14] rounded-2xl p-5 border border-[#ca8a04]/40 shadow-md">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-24 h-28 rounded-xl overflow-hidden bg-slate-900 border-2 border-[#fde047] shrink-0 shadow-md">
            <img
              src="/assets/tiles/founder_kota_narasimha_murthy.jpg"
              alt="Sri Kota Narasimha Murthy"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="space-y-1 text-center sm:text-left flex-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#fde047] bg-[#4a2b1d] px-2.5 py-0.5 rounded-full border border-[#ca8a04]/40">
              Founder & Managing Trustee
            </span>
            <h3 className="text-base sm:text-lg font-black text-white">Sri Kota Narasimha Murthy</h3>
            <p className="text-xs text-amber-200">
              Founder &amp; Managing Trustee — KECTINDIA (Reg. No. 176/2008) · Common Founder across KOTA GROUP INDIA (29/2017) &amp; Business Circles
            </p>
            <p className="text-[11px] text-amber-100/70 italic">
              “The Upliftment of the Poor Is My Mission. Economic Equality Is My Vision. Public Service Is My Commitment.”
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('about')}
            className="px-4 py-2 bg-[#fde047] hover:bg-yellow-400 text-[#2b1810] font-black text-xs rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-1.5 shrink-0"
          >
            <span>Read Bio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <LeadershipVoicePlayer
          id="kect-home-founder-statement"
          speakerName="Sri Kota Narasimha Murthy"
          speakerRole="Founder & Managing Trustee, KECT INDIA"
          roleTone="founder"
          variant="dark"
          className="mt-4"
          messageText="Sri Kota Narasimha Murthy, Founder and Managing Trustee of Kota Education and Charitable Trust, KECT INDIA. The upliftment of the poor is my mission. Economic equality is my vision. Public service is my commitment. Through KECT, established in 2008, we connect hearts and build self-reliant futures across all states and villages of India."
        />
      </div>

      {/* =====================================================================
          FOUNDER'S JOURNEY: THE 13 COMPLETE SECTIONS
          ===================================================================== */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#ca8a04]/40 pb-2">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#fde047]">
              Historic Master Plan & Memoir
            </span>
            <h2 className="text-lg font-black text-white font-display">
              My Journey – The Foundation of an Integrated Vision for Social Transformation
            </h2>
          </div>
          <span className="text-[11px] text-amber-300 font-bold bg-[#4a2b1d] px-2.5 py-1 rounded-lg border border-[#ca8a04]/30">
            13 Chapters
          </span>
        </div>

        <div className="space-y-2.5">
          {journeySections.map((sec) => {
            const isExpanded = expandedSection === sec.num;
            return (
              <div
                key={sec.num}
                className="rounded-xl overflow-hidden bg-[#361e14] border border-[#ca8a04]/30 transition-all shadow-xs"
              >
                <button
                  onClick={() => toggleSection(sec.num)}
                  className="w-full p-3.5 sm:p-4 flex items-center justify-between text-left hover:bg-[#422619] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 pr-2">
                    <span className="w-7 h-7 rounded-lg bg-[#fde047] text-[#2b1810] font-black text-xs flex items-center justify-center shrink-0">
                      {sec.num}
                    </span>
                    <h3 className="text-xs sm:text-sm font-extrabold text-white">
                      {sec.title}
                    </h3>
                  </div>
                  <div className="shrink-0 text-amber-300">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-4 pt-2 text-xs text-amber-100/90 leading-relaxed border-t border-[#ca8a04]/20 whitespace-pre-line bg-[#2e1910] space-y-3">
                    <LeadershipVoicePlayer
                      id={`kect-journey-chapter-${sec.num}`}
                      speakerName="Sri Kota Narasimha Murthy"
                      speakerRole={`Chapter ${sec.num}: ${sec.title}`}
                      roleTone="founder"
                      variant="dark"
                      messageText={`${sec.title}. ${sec.content}`}
                    />
                    <div>{sec.content}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
