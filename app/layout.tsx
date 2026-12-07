import type { Metadata } from "next";
import "./globals.css";
import Footer from "./components/Footer";
import Header from "./components/Header";
import { AuthProvider } from "./context/AuthContext";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.paymm.in"),
  manifest: "/manifest.json",
  title: {
    default: "Paymm – Cheap Flight Tickets | Compare & Book Air Tickets Online",
    template: "%s | Paymm",
  },
  description:
    "Book cheap flight tickets with Paymm. Compare airline prices, find best deals on air tickets, and enjoy fast, secure flight booking online. Save up to 40% on flights.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="flex custom-scrollbar min-h-screen  flex-col">
        <AuthProvider>
          <Header />

          <main className="flex-1 ">{children}</main>

          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
