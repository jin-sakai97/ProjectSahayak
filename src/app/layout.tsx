import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ModernNavbar } from "@/components/ModernNavbar";
import { AuthProvider } from "@/contexts/AuthContext";

const inter = Inter({ 
  subsets: ["latin"],
  display: 'swap',
  variable: '--font-inter'
});

export const metadata: Metadata = {
  title: "SchemeMatch - Find & Apply to Government Benefits in Minutes",
      description: "Discover government schemes you&apos;re eligible for with our smart matching system. Get personalized checklists and apply to scholarships, subsidies, and more.",
  keywords: "government schemes, benefits, scholarships, subsidies, eligibility, India, government benefits, PM Kisan, Ayushman Bharat",
  authors: [{ name: "SchemeMatch Team" }],
  openGraph: {
    title: "SchemeMatch - Find & Apply to Government Benefits in Minutes",
    description: "Discover government schemes you&apos;re eligible for with our smart matching system.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased" suppressHydrationWarning={true}>
        <AuthProvider>
          <ModernNavbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
