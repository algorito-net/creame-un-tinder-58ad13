"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface MatchedPuppy {
  id: string;
  name: string;
  breed: string;
  age_months: number;
  gender: string;
  size: string;
  bio: string;
  photo_url: string | null;
  owner_name: string;
  location: string;
  matched_at: string;
}

const MOCK_MATCHES: MatchedPuppy[] = [
  {
    id: "1",
    name: "Mochi",
    breed: "Shiba Inu",
    age_months: 6,
    gender: "male",
    size: "small",
    bio: "Doge vibes only 🍩 Loves zoomies and stealing socks.",
    photo_url: null,
    owner_name: "Carlos G.",
    location: "Madrid, Spain",
    matched_at: "2026-02-18T10:30:00Z",
  },
  {
    id: "2",
    name: "Luna",
    breed: "Golden Retriever",
    age_months: 8,
    gender: "female",
    size: "medium",
    bio: "Sunshine in puppy form ☀️ Will fetch anything, anytime.",
    photo_url: null,
    owner_name: "María L.",
    location: "Barcelona, Spain",
    matched_at: "2026-02-17T15:45:00Z",
  },
  {
    id: "3",
    name: "Bruno",
    breed: "French Bulldog",
    age_months: 10,
    gender: "male",
    size: "small",
    bio: "Professional napper 💤 Amateur zoomie artist.",
    photo_url: null,
    owner_name: "Sofía R.",
    location: "Valencia, Spain",
    matched_at: "2026-02-17T09:20:00Z",
  },
  {
    id: "4",
    name: "Cleo",
    breed: "Dalmatian",
    age_months: 5,
    gender: "female",
    size: "large",
    bio: "Spots and all 🐾 Born to run, loves splashing in puddles.",
    photo_url: null,
    owner_name: "Andrés M.",
    location: "Seville, Spain",
    matched_at: "2026-02-16T18:00:00Z",
  },
  {
    id: "5",
    name: "Peanut",
    breed: "Beagle",
    age_months: 7,
    gender: "male",
    size: "small",
    bio: "Nose always on the ground 👃 Treat detective extraordinaire.",
    photo_url: null,
    owner_name: "Elena V.",
    location: "Bilbao, Spain",
    matched_at: "2026-02-16T11:10:00Z",
  },
  {
    id: "6",
    name: "Nala",
    breed: "Husky",
    age_months: 9,
    gender: "female",
    size: "large",
    bio: "Howling at everything since 2025 🐺 Ice cube connoisseur.",
    photo_url: null,
    owner_name: "Pablo T.",
    location: "Zaragoza, Spain",
    matched_at: "2026-02-15T20:00:00Z",
  },
];

function getAgeLabel(months: number): string {
  if (months < 12) return `${months}mo`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  return rem > 0 ? `${years}y ${rem}mo` : `${years}y`;
}

function getSizeEmoji(size: string): string {
  const map: Record<string, string> = {
    tiny: "🐭",
    small: "🐇",
    medium: "🐕",
    large: "🦮",
    giant: "🐻",
  };
  return map[size] ?? "🐕";
}

function getGenderIcon(gender: string): string {
  if (gender === "male") return "♂";
  if (gender === "female") return "♀";
  return "◎";
}

function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function MatchCard({ puppy, index }: { puppy: MatchedPuppy; index: number }) {
  const [hovered, setHovered] = useState(false);
  const photoSeed = puppy.photo_url ?? `puppy-${puppy.name.toLowerCase()}-${puppy.id}`;
  const photoUrl = puppy.photo_url ?? `https://picsum.photos/seed/${photoSeed}/400/400`;

  return (
    <div
      className={cn(
        "group relative rounded-2xl border border-border bg-card shadow-sm overflow-hidden",
        "hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer",
        "animate-in fade-in slide-in-from-bottom-4"
      )}
      style={{ animationDelay: `${index * 80}ms`, animationFillMode: "both" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Photo */}
      <div className="relative aspect-square overflow-hidden">
        <img
          src={photoUrl}
          alt={`${puppy.name} the ${puppy.breed}`}
          className={cn(
            "w-full h-full object-cover transition-transform duration-500",
            hovered ? "scale-110" : "scale-100"
          )}
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* Match badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 shadow-sm">
          <span className="text-xs">💚</span>
          <span className="text-xs font-semibold text-primary-foreground">Match!</span>
        </div>

        {/* Matched time */}
        <div className="absolute top-3 right-3 rounded-full bg-black/50 backdrop-blur-sm px-2.5 py-1">
          <span className="text-xs text-primary-foreground/80">{timeAgo(puppy.matched_at)}</span>
        </div>

        {/* Name on photo */}
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-end justify-between">
            <div>
              <h3 className="text-xl font-bold text-primary-foreground leading-tight drop-shadow-md">
                {puppy.name}
              </h3>
              <p className="text-sm text-primary-foreground/80 drop-shadow-sm">{puppy.breed}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-lg">{getSizeEmoji(puppy.size)}</span>
              <span className="text-sm font-bold text-primary-foreground/90">{getGenderIcon(puppy.gender)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4 space-y-3">
        {/* Meta badges */}
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground border border-border">
            🎂 {getAgeLabel(puppy.age_months)}
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground border border-border capitalize">
            📐 {puppy.size}
          </span>
          {puppy.location && (
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground border border-border">
              📍 {puppy.location}
            </span>
          )}
        </div>

        {/* Bio */}
        {puppy.bio && (
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {puppy.bio}
          </p>
        )}

        {/* Owner */}
        <div className="flex items-center gap-2 pt-1">
          <img
            src={`https://picsum.photos/seed/owner-${puppy.id}/40/40`}
            alt={`Owner ${puppy.owner_name}`}
            className="w-6 h-6 rounded-full object-cover border border-border"
          />
          <span className="text-xs text-muted-foreground">
            Owner: <span className="text-foreground font-medium">{puppy.owner_name}</span>
          </span>
        </div>

        {/* Chat button */}
        <button
          className={cn(
            "w-full rounded-xl border border-primary bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary",
            "hover:bg-primary hover:text-primary-foreground",
            "active:scale-95 transition-all duration-200",
            "flex items-center justify-center gap-2"
          )}
          onClick={(e) => {
            e.stopPropagation();
            alert(`Chat with ${puppy.name} coming soon! 🐾`);
          }}
        >
          <span>💬</span>
          <span>Start Chat</span>
        </button>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-muted border border-border">
        <span className="text-5xl">🐾</span>
      </div>
      <h2 className="text-2xl font-bold text-foreground mb-2">No matches yet!</h2>
      <p className="text-muted-foreground max-w-sm mb-8 leading-relaxed">
        Go swipe on some adorable puppies and come back when you've made some furry connections.
      </p>
      <Link
        href="/swipe"
        className={cn(
          "rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground",
          "hover:opacity-90 active:scale-95 transition-all duration-200",
          "flex items-center gap-2 shadow-sm"
        )}
      >
        <span>🐶</span>
        <span>Start Swiping</span>
      </Link>
    </div>
  );
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<MatchedPuppy[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "male" | "female">("all");

  useEffect(() => {
    // Simulate API fetch
    const timer = setTimeout(() => {
      setMatches(MOCK_MATCHES);
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const filtered = matches.filter((m) => {
    if (filter === "all") return true;
    return m.gender === filter;
  });

  return (
    <main className="min-h-screen bg-background pb-16">
      {/* Hero header */}
      <div className="relative overflow-hidden border-b border-border bg-card">
        <div className="absolute inset-0 opacity-5">
          <img
            src="https://picsum.photos/seed/matches-hero/1200/300"
            alt="decorative background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary shadow-md">
                <span className="text-2xl">💚</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground" style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}>
                  Your Matches
                </h1>
                <p className="text-muted-foreground text-sm">
                  {loading ? "Loading..." : `${matches.length} adorable connection${matches.length !== 1 ? "s" : ""}`}
                </p>
              </div>
            </div>
            <p className="text-muted-foreground max-w-xl mt-4 leading-relaxed">
              These puppies liked you back! 🐾 Reach out and schedule a playdate — every great friendship starts with a wag.
            </p>
          </div>

          {/* Filter tabs */}
          <div className="mt-6 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "100ms" }}>
            {(["all", "female", "male"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 border",
                  filter === f
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-muted text-muted-foreground border-border hover:text-foreground hover:border-foreground/20"
                )}
              >
                {f === "all" ? "🐾 All" : f === "male" ? "♂ Boys" : "♀ Girls"}
              </button>
            ))}

            {!loading && filtered.length > 0 && (
              <span className="ml-auto text-xs text-muted-foreground">
                {filtered.length} shown
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {loading ? (
          /* Skeleton loader */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card overflow-hidden animate-pulse">
                <div className="aspect-square bg-muted" />
                <div className="p-4 space-y-3">
                  <div className="flex gap-2">
                    <div className="h-5 w-16 rounded-full bg-muted" />
                    <div className="h-5 w-20 rounded-full bg-muted" />
                  </div>
                  <div className="h-4 w-full rounded bg-muted" />
                  <div className="h-4 w-3/4 rounded bg-muted" />
                  <div className="h-10 w-full rounded-xl bg-muted mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((puppy, index) => (
              <MatchCard key={puppy.id} puppy={puppy} index={index} />
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        {!loading && filtered.length > 0 && (
          <div className="mt-12 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="text-muted-foreground text-sm mb-4">Want more matches?</p>
            <Link
              href="/swipe"
              className={cn(
                "inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground",
                "hover:opacity-90 active:scale-95 transition-all duration-200 shadow-sm"
              )}
            >
              <span>🐶</span>
              <span>Keep Swiping</span>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}