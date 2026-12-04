import type { Metadata } from "next";
import Link from "next/link";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Laptop Ledger | Product Management",
  description: "A simple inventory for browsing and managing laptop products.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider>
          <div className="siteShell">
            <header className="siteHeader">
              <Link aria-label="Laptop Ledger home" className="brandMark" href="/">
                <span aria-hidden="true" className="brandIcon">L</span>
                <span>Laptop Ledger</span>
              </Link>
              <nav aria-label="Main navigation" className="mainNav">
                <Link href="/products">Products</Link>
                <Link href="/products/new">Add laptop</Link>
                <Link href="/admin">Admin stats</Link>
              </nav>
            </header>
            <main>{children}</main>
            <footer className="siteFooter">A clearer view of your laptop inventory.</footer>
          </div>
        </ClerkProvider>
      </body>
    </html>
  );
}
