import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Holiday Packages - Paymm",
  description: "Book holiday packages with Paymm. Customized tours, honeymoon packages, family vacations & more.",
};

export default function PackagesPage() {
  return (
    <main className="min-h-screen bg-lav">
      <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="font-display text-4xl md:text-5xl font-extrabold text-ink">Holiday Packages</h1>
          <p className="text-ink-2 mt-4 max-w-2xl mx-auto">Curated holiday packages for every traveler. Honeymoon, family, adventure & more.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { img: "🏔️", title: "Hill Stations", desc: "Manali, Shimla, Ooty, Munnar", price: "From ₹12,999" },
            { img: "🏖️", title: "Beach Holidays", desc: "Goa, Andaman, Kerala, Maldives", price: "From ₹18,999" },
            { img: "🏜️", title: "Adventure Tours", desc: "Leh-Ladakh, Rishikesh, Spiti", price: "From ₹15,999" },
            { img: "🕌", title: "Heritage & Culture", desc: "Rajasthan, Kerala, Varanasi", price: "From ₹14,999" },
            { img: "💑", title: "Honeymoon Special", desc: "Romantic getaways for couples", price: "From ₹22,999" },
            { img: "👨‍👩‍👧‍👦", title: "Family Packages", desc: "Kid-friendly destinations & activities", price: "From ₹16,999" },
          ].map((pkg, i) => (
            <div key={i} className="card p-6 hover:shadow-lg transition-shadow h-full">
              <div className="text-4xl mb-4">{pkg.img}</div>
              <h3 className="font-bold text-xl text-ink mb-2">{pkg.title}</h3>
              <p className="text-ink-2 mb-4">{pkg.desc}</p>
              <p className="text-brand font-extrabold text-lg">{pkg.price}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-hair p-6 md:p-8">
          <h2 className="font-display text-2xl font-extrabold text-ink mb-6">Why Book with Paymm?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              "Handpicked hotels & experiences",
              "Transparent pricing - no hidden costs",
              "24/7 trip support",
              "Flexible cancellation options",
              "Local expert guides",
              "Customizable itineraries",
            ].map((reason, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-brand-soft text-brand flex items-center justify-center mt-0.5 shrink-0">
                  <span className="text-xs">✓</span>
                </div>
                <p className="text-ink-2">{reason}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}