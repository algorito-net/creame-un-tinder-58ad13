import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PawMatch — Find Puppy Playdates",
  description:
    "Swipe right on adorable puppies and find the perfect playdate companion for your furry best friend. PawMatch connects dog lovers everywhere.",
  keywords: ["puppies", "dogs", "playdates", "pet matching", "dog lovers"],
  authors: [{ name: "PawMatch Team" }],
  openGraph: {
    title: "PawMatch — Find Puppy Playdates",
    description:
      "Swipe right on adorable puppies and find the perfect playdate companion.",
    type: "website",
    images: [
      {
        url: "https://picsum.photos/seed/pawmatch-og/1200/630",
        width: 1200,
        height: 630,
        alt: "PawMatch — Puppy Matching App",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PawMatch — Find Puppy Playdates",
    description:
      "Swipe right on adorable puppies and find the perfect playdate companion.",
    images: ["https://picsum.photos/seed/pawmatch-og/1200/630"],
  },
};

function NavBar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/80 backdrop-blur-md">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-sm group-hover:scale-105 transition-transform duration-200">
              <span className="text-lg">🐾</span>
            </div>
            <span
              className="text-xl font-bold text-foreground"
              style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
            >
              Paw
              <span className="text-primary">Match</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            <Link
              href="/"
              className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-150"
            >
              Discover
            </Link>
            <Link
              href="/matches"
              className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-150"
            >
              Matches
            </Link>
            <Link
              href="/messages"
              className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-150"
            >
              Messages
            </Link>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <button
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-150 active:scale-95"
              aria-label="Notifications"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              {/* Notification dot */}
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-card" />
            </button>

            {/* Profile Avatar */}
            <Link
              href="/profile"
              className="flex h-9 w-9 items-center justify-center rounded-lg overflow-hidden border-2 border-primary/30 hover:border-primary transition-colors duration-150 active:scale-95"
              aria-label="Go to profile"
            >
              <img
                src="https://picsum.photos/seed/user-profile/100/100"
                alt="Your profile"
                className="h-full w-full object-cover"
              />
            </Link>

            {/* Mobile Menu Button */}
            <button
              className="flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-150 active:scale-95"
              aria-label="Open menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md">
        <div className="flex items-center justify-around px-2 py-2">
          <Link
            href="/"
            className="flex flex-col items-center gap-1 rounded-xl px-4 py-2 text-muted-foreground hover:text-primary transition-colors duration-150 active:scale-95"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <span className="text-xs font-medium">Discover</span>
          </Link>

          <Link
            href="/matches"
            className="flex flex-col items-center gap-1 rounded-xl px-4 py-2 text-muted-foreground hover:text-primary transition-colors duration-150 active:scale-95"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <span className="text-xs font-medium">Matches</span>
          </Link>

          <Link
            href="/messages"
            className="flex flex-col items-center gap-1 rounded-xl px-4 py-2 text-muted-foreground hover:text-primary transition-colors duration-150 active:scale-95"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="text-xs font-medium">Messages</span>
          </Link>

          <Link
            href="/profile"
            className="flex flex-col items-center gap-1 rounded-xl px-4 py-2 text-muted-foreground hover:text-primary transition-colors duration-150 active:scale-95"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="5" />
              <path d="M20 21a8 8 0 1 0-16 0" />
            </svg>
            <span className="text-xs font-medium">Profile</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <body
        className={`${plusJakartaSans.variable} font-sans bg-background text-foreground antialiased min-h-screen`}
      >
        <div className="flex min-h-screen flex-col">
          <NavBar />
          <main className="flex-1 pb-20 md:pb-0">
            {children}
          </main>
          <footer className="hidden md:block border-t border-border bg-card/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🐾</span>
                  <span className="text-sm font-semibold text-foreground">
                    PawMatch
                  </span>
                  <span className="text-sm text-muted-foreground">
                    — Connecting puppies everywhere
                  </span>
                </div>
                <div className="flex items-center gap-6">
                  <Link
                    href="/about"
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    About
                  </Link>
                  <Link
                    href="/privacy"
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Privacy
                  </Link>
                  <Link
                    href="/terms"
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Terms
                  </Link>
                  <span className="text-xs text-muted-foreground">
                    © {new Date().getFullYear()} PawMatch
                  </span>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}