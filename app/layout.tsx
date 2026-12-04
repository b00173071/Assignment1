import type { Metadata } from "next";
import Link from "next/link";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Products",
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
              <nav aria-label="Main navigation" className="mainNav">
                <Link href="/">Home</Link>
                <Link href="/products">Products</Link>
                <Link href="/products/new">Add</Link>
                <Link href="/admin">Stats</Link>
              </nav>
            </header>
            <main>{children}</main>
          </div>
        </ClerkProvider>
      </body>
    </html>
  );
}
