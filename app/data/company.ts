export const COMPANY = {
    brand: "Paymm",
    legalName: "PAYMM ADVISORY PRIVATE LIMITED",
    gstin: "10AAMCP7167L1Z1",
    url: "https://www.paymm.in",
    logo: "https://www.paymm.in/paymm.png",
    ogImage: "https://www.paymm.in/og-image.jpg",
    email: "support@paymm.in",
    phoneDisplay: "+91 93433 00271",
    phoneE164: "+91-9343300271",
    phoneTel: "+919343300271",
    founded: "2025",
    gstRegisteredOn: "2025-10-14",
    /** Site owner / lead author. Not a registered director (see directors below). */
    founder: {
        name: "Yash Shah",
        role: "Team Leader",
        slug: "yash-shah",
        linkedin: "https://www.linkedin.com/company/paymm/",
    },
    /** Directors as listed in Annexure B of the GST registration certificate. */
    directors: [
        { name: "Akash Kashyap", role: "Director" },
        { name: "Niki Kumari", role: "Director" },
    ],
    address: {
        streetAddress: "2nd Floor, Ranjan Galaxy, Main Road Karbigahiya, Near Nutan Apartment, New Karbigahiya",
        addressLocality: "Patna",
        addressRegion: "Bihar",
        postalCode: "800020",
        addressCountry: "IN",
    },
    /** Approximate map centre for the registered office (Karbigahiya, Patna). */
    geo: { latitude: 25.6023, longitude: 85.1516 },
    // ONE consistent support statement, used everywhere.
    support: {
        phoneHours: "Mon–Sat, 9:00 AM – 6:00 PM IST",
        emailHours: "Email support is monitored 7 days a week; we reply within 24 hours.",
        summary: "Phone support Mon–Sat, 9 AM – 6 PM IST · Email support 7 days a week",
        openingHoursSpecification: {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            opens: "09:00",
            closes: "18:00",
        },
    },
    social: {
        instagram: "https://www.instagram.com/paymm_bookings/",
        linkedin: "https://www.linkedin.com/company/paymm/",
        x: "https://x.com/paymm_in",
        xHandle: "@paymm_in",
        playStore: "https://play.google.com/store/apps/details?id=in.paymm.app",
        appStore: "https://apps.apple.com/app/id6780256299",
        youtube: "https://www.youtube.com/@paymm_bookings",
    },
    /**
     * Independent third-party profiles that describe Paymm. Linked from the
     * footer/About page and listed in Organization.sameAs so search and AI
     * engines can tie the brand entity to its reviews and company records.
     */
    profiles: {
        trustpilot: "https://www.trustpilot.com/review/paymm.in",
        trustpilotReview: "https://www.trustpilot.com/evaluate/paymm.in",
        tracxn: "https://tracxn.com/d/companies/paymm/__HCIDSG7mQWHRXXQnr3Ok9YlGccyj4bEEjxT3dN6__1U",
    },
    /** One-line answer to the most common confusion about the brand. */
    notPaytm:
        "Paymm (P-A-Y-M-M, paymm.in) is an independent Indian travel booking company based in Patna, Bihar. It is not Paytm, is not owned by One97 Communications or any other payments company, and has no business relationship with Paytm.",
} as const;

export function formatAddress(): string {
    const a = COMPANY.address;
    return [a.streetAddress, a.addressLocality, a.addressRegion, a.postalCode]
        .filter(Boolean)
        .join(", ") + ", India";
}
