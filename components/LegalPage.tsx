import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const EMAIL = 'theparadigmgroup.ng@gmail.com';
const UPDATED = 'December 2026';

interface Section { heading: string; body: React.ReactNode[]; }
interface Page { title: string; intro: string; sections: Section[]; }

const mail = <a href={`mailto:${EMAIL}`} className="underline underline-offset-4 decoration-[#A07457] break-all">{EMAIL}</a>;

/**
 * Draft legal pages, opened from the footer links (#privacy, #terms, #accessibility).
 * They are general drafts and should be checked by management before they are relied on.
 */
const pages: Record<string, Page> = {
    privacy: {
        title: 'Privacy Policy',
        intro: 'This policy explains how The Paradigm Group Limited, including The Paradigm Architects, handles personal information shared with us through this website.',
        sections: [
            { heading: 'What we collect', body: [
                'This website has no forms or accounts and does not ask for personal information. If you contact us by email or phone, we receive the details you choose to share, such as your name, contact details and the subject of your enquiry.',
            ] },
            { heading: 'How we use it', body: [
                'We use your details only to answer your enquiry, pass it to the right company within the group, and keep a record of our correspondence. We do not sell your information or use it for marketing without your permission.',
            ] },
            { heading: 'Cookies and analytics', body: [
                'This website does not set its own cookies or use tracking or advertising tools. Fonts and some page components are loaded from third-party services, which may record technical details such as your IP address in the normal course of serving them.',
            ] },
            { heading: 'Keeping and protecting information', body: [
                'We keep enquiry details only for as long as needed to deal with them and to meet our legal obligations, and we take reasonable steps to protect them. We handle personal data in line with the Nigeria Data Protection Act 2023.',
            ] },
            { heading: 'Your rights', body: [
                <>You may ask to see, correct or delete the personal information we hold about you, or object to how we use it. Write to us at {mail}.</>,
            ] },
        ],
    },
    terms: {
        title: 'Terms & Conditions',
        intro: 'By using this website you agree to these terms. If you do not agree, please do not use the site.',
        sections: [
            { heading: 'About this website', body: [
                'This website is run by The Paradigm Group Limited and presents the work of The Paradigm Architects and the other companies in the group. It is for general information only and does not form an offer, contract or professional advice.',
            ] },
            { heading: 'Content and ownership', body: [
                'Text, drawings, models, photographs and logos on this website belong to The Paradigm Group Limited, its companies or their clients. They may not be copied, reused or published elsewhere without written permission.',
            ] },
            { heading: 'Accuracy', body: [
                'We aim to keep the information on this site accurate and up to date, but we do not guarantee it is complete or free of errors. Project images and models are for illustration and may differ from the finished buildings.',
            ] },
            { heading: 'Links to other websites', body: [
                'Where this website links to other sites, we are not responsible for their content or practices.',
            ] },
            { heading: 'Liability', body: [
                'To the extent the law allows, we are not liable for any loss arising from the use of this website or reliance on its content.',
            ] },
            { heading: 'Governing law', body: [
                <>These terms are governed by the laws of the Federal Republic of Nigeria. Questions about them can be sent to {mail}.</>,
            ] },
        ],
    },
    accessibility: {
        title: 'Accessibility Statement',
        intro: 'We want everyone to be able to use this website, whatever device or assistive technology they rely on.',
        sections: [
            { heading: 'What we have done', body: [
                'The site adapts to phones, tablets and desktop screens, and can be used with a keyboard. Images have text descriptions, galleries and 3D models can be opened and closed with the keyboard, and animations are reduced when your device asks for reduced motion.',
            ] },
            { heading: 'Known limitations', body: [
                'The 3D building models are visual and cannot be fully described to screen readers; the project photo galleries and descriptions cover the same buildings. Some decorative text uses low contrast.',
            ] },
            { heading: 'Our aim', body: [
                'We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA, and we keep improving the site towards that standard.',
            ] },
            { heading: 'Tell us about a problem', body: [
                <>If you find any part of the site hard to use, please email {mail} and tell us what you were trying to do. We will do our best to help and to fix it.</>,
            ] },
        ],
    },
};

const readHash = () => window.location.hash.slice(1);

/** Shows a legal page over the site while the address ends in its name. */
const LegalPage: React.FC = () => {
    const [key, setKey] = useState(readHash);
    const back = useRef<string>('');
    const closeButton = useRef<HTMLButtonElement>(null);
    const page = pages[key];

    useEffect(() => {
        const onHash = () => setKey(readHash());
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);

    useEffect(() => {
        if (!page) return;
        back.current = 'contact';
        const { overflow } = document.body.style;
        document.body.style.overflow = 'hidden';
        closeButton.current?.focus();
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
        window.addEventListener('keydown', onKey);
        return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', onKey); };
    }, [page]);

    const close = () => {
        history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
        setKey('');
        document.getElementById(back.current)?.scrollIntoView({ block: 'end' });
    };

    return (
        <AnimatePresence>
            {page && (
                <motion.div
                    key={key}
                    role="dialog"
                    aria-modal="true"
                    aria-label={page.title}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="fixed inset-0 z-[70] bg-[#C6C6C5] text-[#535150] overflow-y-auto overscroll-contain"
                >
                    <button
                        ref={closeButton}
                        onClick={close}
                        aria-label={`Close ${page.title}`}
                        className="fixed top-5 right-5 sm:top-8 sm:right-8 z-10 flex items-center justify-center w-12 h-12 rounded-full bg-[#535150] text-[#C6C6C5] hover:bg-[#A07457] hover:text-white transition-colors"
                    >
                        <X size={20} strokeWidth={1.5} />
                    </button>
                    <motion.article
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.15, duration: 0.6, ease: 'easeOut' }}
                        className="max-w-3xl mx-auto px-5 sm:px-8 pt-24 sm:pt-32 pb-20"
                    >
                        <p className="font-architectural text-xs tracking-[0.2em] text-[#A07457] uppercase mb-4">The Paradigm Group</p>
                        <h2 className="font-architectural text-[clamp(1.5rem,6vw,3rem)] leading-tight">{page.title}</h2>
                        <span className="block mt-4 w-24 sm:w-40 h-1 sm:h-1.5 bg-[#A07457]" />
                        <p className="mt-8 font-body text-base sm:text-lg leading-relaxed opacity-80">{page.intro}</p>
                        {page.sections.map((s) => (
                            <section key={s.heading} className="mt-10">
                                <h3 className="font-body font-bold text-[#6b4a35] mb-3">{s.heading}</h3>
                                {s.body.map((p, i) => <p key={i} className="font-body leading-relaxed opacity-80 mb-3">{p}</p>)}
                            </section>
                        ))}
                        <p className="mt-12 font-body text-xs uppercase tracking-[0.2em] opacity-60">Last updated {UPDATED}</p>
                    </motion.article>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default LegalPage;
