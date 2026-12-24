import React from 'react';
import { companies } from './companies.ts';

const ContactFooter: React.FC = () => {
  return (
    <footer id="contact" className="relative w-full min-h-[60vh] bg-[#C6C6C5] flex flex-col justify-between pt-16 sm:pt-24 pb-10 sm:pb-12 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-24 text-[#535150]">

      {/* Main Content: Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 sm:gap-y-16 lg:gap-x-8 xl:gap-x-12 w-full flex-grow">

        {/* Left: Brand Name (Takes 5 columns) */}
        <div className="lg:col-span-5">
          <h2 className="font-architectural text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight text-[#535150] leading-none">
            The<br />Paradigm<br />Group
          </h2>
          <ul className="mt-8 space-y-2 text-sm opacity-80">
            {companies.map(({ name, sector, url, current }) => (
              <li key={name}>
                {url ? <a href={url} className="inline-block py-2.5 lg:py-0 hover:text-[#A07457] transition-colors">{name}</a> : name}
                <span className="opacity-70">, {sector.toLowerCase()}{!url && !current && ' (coming soon)'}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Info Grid (Takes 7 columns -> 3 internal columns) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8 xl:gap-12 text-sm md:text-base lg:text-sm xl:text-base">

          {/* Column 1: Head Office */}
          <div className="space-y-4">
            <h4 className="font-bold text-[#A07457]">Head Office</h4>
            <address className="not-italic opacity-80 leading-relaxed">
              Wing A, 2nd floor, U.L.O Plaza,<br />
              No. 34, Sokode Crescent,<br />
              Wuse, Zone 5, Abuja.<br />
              <a href="mailto:theparadigmgroup.ng@gmail.com" className="block mt-2 py-2 lg:mt-4 lg:py-0 break-all hover:text-[#A07457] transition-colors">theparadigmgroup.ng@gmail.com</a>
            </address>
          </div>


          {/* Column 2: Inquiries */}
          <div className="space-y-4">
            <h4 className="font-bold text-[#A07457]">Inquiries</h4>
            <div className="opacity-80 leading-relaxed">
              <p className="mb-4">For any inquiries, questions or commendations, please call:</p>
              <a href="tel:+2347074144444" className="block py-2 lg:py-0 hover:text-[#A07457] transition-colors">Abuja: +234 707 414 4444</a>
              <a href="tel:+2349139003113" className="block py-2 lg:py-0 lg:mt-1 hover:text-[#A07457] transition-colors">Kano: +234 913 900 3113</a>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar: Divider + Legal + Copyright */}
      <div className="w-full mt-16 sm:mt-24">
        <div className="w-full h-px bg-[#535150]/20 mb-6" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center text-xs opacity-60 gap-4">

          {/* Left: Legal Links */}
          <div className="flex flex-wrap gap-x-5 gap-y-0 md:gap-8">
            <a href="#privacy" className="py-2.5 lg:py-0 hover:text-[#A07457] transition-colors">Privacy Policy</a>
            <a href="#terms" className="py-2.5 lg:py-0 hover:text-[#A07457] transition-colors">Terms &amp; Conditions</a>
            <a href="#accessibility" className="py-2.5 lg:py-0 hover:text-[#A07457] transition-colors">Accessibility Statement</a>
          </div>

          {/* Right: Copyright */}
          <div className="md:text-right">
            © 2026 The Paradigm Group Limited. <span className="whitespace-nowrap">Site by Sanadacchi x Zaza.</span>
          </div>
        </div>
      </div>

    </footer>
  );
};

export default ContactFooter;