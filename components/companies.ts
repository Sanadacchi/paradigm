import architectsLogo from './img/companies/architects.webp';
import paracoreLogo from './img/companies/paracore.webp';
import pararealtyLogo from './img/companies/pararealty.webp';
import paralineLogo from './img/companies/paraline.webp';

export interface Company {
    name: string;
    sector: string;
    description: string;
    logo: string;
    /** True for the company this website belongs to. */
    current?: boolean;
    /** Add the address once a company's site is live: "Coming soon" then becomes a link. */
    url?: string;
}

/**
 * The companies of The Paradigm Group. The Companies section and the footer
 * both read this list, so adding a company here adds it everywhere.
 */
export const companies: Company[] = [
    {
        name: 'The Paradigm Architects',
        sector: 'Architecture',
        description: 'Architectural design, planning, technical documentation and consultancy.',
        logo: architectsLogo,
        current: true,
    },
    {
        name: 'The Paracore Limited',
        sector: 'Construction',
        description: 'Building construction, project execution, site coordination and delivery support.',
        logo: paracoreLogo,
    },
    {
        name: 'The ParaRealty Limited',
        sector: 'Real Estate',
        description: 'Property development, sales, leasing, sourcing and real estate advisory.',
        logo: pararealtyLogo,
    },
    {
        name: 'The Paraline Limited',
        sector: 'General Services',
        description: 'Procurement, supply, logistics, facilities and general business support.',
        logo: paralineLogo,
    },
];
