import React from 'react';
import { AlertTriangle, Mail, MessageCircle, Phone, ShieldAlert, Copyright } from 'lucide-react';

export const OfficialPublicNoticeSection: React.FC = () => {
  return (
    <section
      id="important-public-notice"
      data-no-translate="true"
      className="bg-[#064e3b] rounded-3xl border-2 border-[#fbbf24] p-5 sm:p-8 shadow-2xl space-y-6 text-[#ecfdf5]"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#fbbf24]/30 pb-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#022c22] border-2 border-[#fbbf24] text-[#fbbf24] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="inline-block text-[10px] font-black uppercase tracking-widest text-[#022c22] bg-[#fbbf24] px-2.5 py-0.5 rounded">
              Official Management Announcement · English &amp; తెలుగు
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white font-display mt-1">
              Important Public Notice / ముఖ్యమైన ప్రజా ప్రకటన
            </h2>
          </div>
        </div>
      </div>

      {/* Bilingual Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* ENGLISH NOTICE */}
        <div className="bg-[#022c22] border border-[#fbbf24]/40 rounded-2xl p-5 space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-[#fbbf24] font-black text-xs sm:text-sm uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <h3>PUBLIC NOTICE – IMPORTANT WARNING</h3>
            </div>
            <div className="space-y-2.5 text-xs sm:text-[13px] text-[#ecfdf5] leading-relaxed">
              <p>
                Kota Group India and KECT India hereby inform the public that no money is collected from the general public on behalf of these organizations.
              </p>
              <p className="font-semibold text-[#fde68a]">
                Therefore, the public is strictly advised not to pay money to any individual claiming to represent Kota Group India or KECT India.
              </p>
              <p>
                If anyone is found collecting money illegally by using the name of Kota Group India or KECT India, the management reserves the right to examine the evidence and initiate appropriate legal action in accordance with applicable law.
              </p>
              <p>
                If anyone asks you for money in the name of these organizations, please immediately report the matter to the Head Office using the official contact details below.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-emerald-800/80 space-y-2.5">
            <div className="flex items-center gap-2 text-[#fbbf24] font-black text-xs sm:text-sm uppercase tracking-wider">
              <Copyright className="w-4 h-4 shrink-0" />
              <h3>MOBILE APP – COPYRIGHT, CONTENT AND DESIGN NOTICE</h3>
            </div>
            <div className="space-y-2 text-xs sm:text-[13px] text-[#d1fae5] leading-relaxed">
              <p>
                Our mobile application was developed with the assistance of AI technology to fulfill our commitments to the public as quickly as possible.
              </p>
              <p>
                During development, some third-party photographs, images, videos, written content, or design elements may have appeared unintentionally.
              </p>
              <p>
                If any individual or organization believes that their copyrighted or proprietary content has been used without permission, they are requested to contact our Head Office with valid proof.
              </p>
              <p>
                Upon verification of genuine ownership or copyright, the management will immediately review the request and remove or replace the concerned content.
              </p>
            </div>
          </div>
        </div>

        {/* TELUGU NOTICE */}
        <div className="bg-[#022c22] border border-[#fbbf24]/40 rounded-2xl p-5 space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-[#fbbf24] font-black text-xs sm:text-sm tracking-wide">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <h3>ప్రజా ప్రకటన – ముఖ్య హెచ్చరిక</h3>
            </div>
            <div className="space-y-2.5 text-xs sm:text-[13px] text-[#ecfdf5] leading-relaxed">
              <p>
                కోట గ్రూప్ ఇండియా మరియు కెక్ట్ ఇండియా సంస్థల తరఫున సాధారణ ప్రజల నుండి ఎటువంటి డబ్బు వసూలు చేయబడదని ప్రజలకు తెలియజేయబడుతోంది.
              </p>
              <p className="font-semibold text-[#fde68a]">
                కావున, కోట గ్రూప్ ఇండియా లేదా కెక్ట్ ఇండియా ప్రతినిధులమని చెప్పుకునే ఏ వ్యక్తికైనా ప్రజలు ఎటువంటి డబ్బు చెల్లించవద్దని కఠినంగా సూచించబడుతోంది.
              </p>
              <p>
                కోట గ్రూప్ ఇండియా లేదా కెక్ట్ ఇండియా పేరును ఉపయోగించి ఎవరైనా అక్రమంగా డబ్బు వసూలు చేస్తున్నట్లు తేలితే, యాజమాన్యం ఆధారాలను పరిశీలించి సంబంధిత చట్టం ప్రకారం తగిన చట్టపరమైన చర్యలు తీసుకునే హక్కును కలిగి ఉంటుంది.
              </p>
              <p>
                ఈ సంస్థల పేరుతో ఎవరైనా మిమ్మల్ని డబ్బు అడిగితే, దయచేసి క్రింది అధికారిక సంప్రదింపు వివరాల ద్వారా తక్షణమే ప్రధాన కార్యాలయానికి సమాచారం అందించండి.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-emerald-800/80 space-y-2.5">
            <div className="flex items-center gap-2 text-[#fbbf24] font-black text-xs sm:text-sm tracking-wide">
              <Copyright className="w-4 h-4 shrink-0" />
              <h3>మొబైల్ యాప్ – కాపీరైట్, కంటెంట్ మరియు డిజైన్ ప్రకటన</h3>
            </div>
            <div className="space-y-2 text-xs sm:text-[13px] text-[#d1fae5] leading-relaxed">
              <p>
                ప్రజలకు మా నిబద్ధతలను సాధ్యమైనంత త్వరగా నెరవేర్చడానికి మా మొబైల్ అప్లికేషన్ AI సాంకేతికత సహాయంతో అభివృద్ధి చేయబడింది.
              </p>
              <p>
                అభివృద్ధి సమయంలో, కొన్ని మూడవ పక్ష (third-party) ఛాయాచిత్రాలు, చిత్రాలు, వీడియోలు, లిఖిత సమాచారం లేదా డిజైన్ అంశాలు ఉద్దేశపూర్వకంగా కాకుండా అనుకోకుండా చేరి ఉండవచ్చు.
              </p>
              <p>
                ఏ వ్యక్తి లేదా సంస్థ అయినా తమ కాపీరైట్ లేదా యాజమాన్య కంటెంట్ అనుమతి లేకుండా ఉపయోగించబడిందని భావిస్తే, దయచేసి తగిన ధృవీకరణ ఆధారాలతో మా ప్రధాన కార్యాలయాన్ని సంప్రదించవలసిందిగా కోరుతున్నాము.
              </p>
              <p>
                నిజమైన యాజమాన్యం లేదా కాపీరైట్ నిర్ధారించబడిన తర్వాత, యాజమాన్యం వెంటనే అభ్యర్థనను పరిశీలించి సంబంధిత కంటెంట్‌ను తొలగించడం లేదా మార్చడం జరుగుతుంది.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Official Contact Details & Management Footer */}
      <div className="bg-[#011e17] border border-[#fbbf24]/50 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-900 pb-3">
          <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#fbbf24]">
            Official Contact Details / అధికారిక సంప్రదింపు వివరాలు
          </h4>
          <span className="text-[11px] font-bold text-[#a7f3d0]">
            Head Office Reporting &amp; Verification Desk
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <a
            href="mailto:kotagroup2017@gmail.com"
            className="flex items-center gap-3 p-3.5 rounded-xl bg-[#022c22] border border-emerald-800 hover:border-[#fbbf24] transition"
          >
            <Mail className="w-4 h-4 text-[#fbbf24] shrink-0" />
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase text-[#a7f3d0]">
                KOTA GROUP INDIA Email
              </span>
              <span className="font-bold text-white break-all">kotagroup2017@gmail.com</span>
            </div>
          </a>

          <a
            href="mailto:kotaeducation@gmail.com"
            className="flex items-center gap-3 p-3.5 rounded-xl bg-[#022c22] border border-emerald-800 hover:border-[#fbbf24] transition"
          >
            <Mail className="w-4 h-4 text-[#fbbf24] shrink-0" />
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase text-[#a7f3d0]">
                KECT INDIA Email
              </span>
              <span className="font-bold text-white break-all">kotaeducation@gmail.com</span>
            </div>
          </a>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#022c22] border border-emerald-800">
            <div className="flex items-center gap-3 min-w-0">
              <Phone className="w-4 h-4 text-[#fbbf24] shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase text-[#a7f3d0]">
                  Official Phone / WhatsApp
                </span>
                <a href="tel:8247214979" className="font-mono font-black text-white hover:text-[#fbbf24]">
                  8247214979
                </a>
              </div>
            </div>
            <a
              href="https://wa.me/918247214979"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-lg bg-[#fbbf24] hover:brightness-105 text-[#022c22] font-black text-[11px] flex items-center gap-1.5 shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="pt-2 border-t border-emerald-900/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] font-black text-[#fde68a]">
          <span>MANAGEMENT – KOTA GROUP INDIA &amp; KECT INDIA</span>
          <span>యాజమాన్యం – కోట గ్రూప్ ఇండియా &amp; కెక్ట్ ఇండియా</span>
        </div>
      </div>
    </section>
  );
};
