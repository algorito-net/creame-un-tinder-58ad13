"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface Puppy {
  id: string;
  name: string;
  breed: string;
  age_months: number;
  gender: string;
  size: string;
  bio: string | null;
  photo_url: string | null;
  owner_name: string;
  location: string | null;
  is_vaccinated: boolean;
  is_neutered: boolean;
}

const DEMO_PUPPIES: Puppy[] = [
  {
    id: "1",
    name: "Mochi",
    breed: "Shiba Inu",
    age_months: 6,
    gender: "male",
    size: "small",
    bio: "Doge vibes only 🍩 I love zoomies in the park and stealing socks from my humans.",
    photo_url: "https://picsum.photos/seed/shiba-puppy/600/800",
    owner_name: "Carlos M.",
    location: "Madrid, Spain",
    is_vaccinated: true,
    is_neutered: false,
  },
  {
    id: "2",
    name: "Luna",
    breed: "Golden Retriever",
    age_months: 4,
    gender: "female",
    size: "medium",
    bio: "Sunshine in dog form ☀️ Will cuddle for treats. Expert ball fetcher and puddle finder.",
    photo_url: "https://picsum.photos/seed/golden-puppy/600/800",
    owner_name: "María G.",
    location: "Barcelona, Spain",
    is_vaccinated: true,
    is_neutered: true,
  },
  {
    id: "3",
    name: "Churro",
    breed: "French Bulldog",
    age_months: 8,
    gender: "male",
    size: "small",
    bio: "Professional napper 😴 Amateur zoomie artist. Will snore loudly and look adorable doing it.",
    photo_url: "https://picsum.photos/seed/frenchbull-puppy/600/800",
    owner_name: "Ana R.",
    location: "Sevilla, Spain",
    is_vaccinated: true,
    is_neutered: false,
  },
  {
    id: "4",
    name: "Nala",
    breed: "Labrador Mix",
    age_months: 5,
    gender: "female",
    size: "medium",
    bio: "Rescue queen 👑 Loves everyone she meets. Best playdate partner — 10/10 recommended.",
    photo_url: "https://picsum.photos/seed/labrador-puppy/600/800",
    owner_name: "Diego F.",
    location: "Valencia, Spain",
    is_vaccinated: true,
    is_neutered: true,
  },
  {
    id: "5",
    name: "Peanut",
    breed: "Beagle",
    age_months: 7,
    gender: "male",
    size: "small",
    bio: "Nose-first into every adventure 🌿 Certified howl enthusiast and professional beggar.",
    photo_url: "https://picsum.photos/seed/beagle-puppy/600/800",
    owner_name: "Sofia L.",
    location: "Bilbao, Spain",
    is_vaccinated: false,
    is_neutered: false,
  },
  {
    id: "6",
    name: "Coco",
    breed: "Pomeranian",
    age_months: 3,
    gender: "female",
    size: "tiny",
    bio: "Tiny floof with maximum energy ⚡ Thinks she is a Great Dane. Will boss around any dog twice her size.",
    photo_url: "https://picsum.photos/seed/pomeranian-puppy/600/800",
    owner_name: "Elena V.",
    location: "Málaga, Spain",
    is_vaccinated: true,
    is_neutered: false,
  },
];

const SIZE_LABELS: Record<string, string> = {
  tiny: "Tiny",
  small: "Small",
  medium: "Medium",
  large: "Large",
  giant: "Giant",
};

const GENDER_EMOJI: Record<string, string> = {
  male: "♂️",
  female: "♀️",
  unknown: "🐾",
};

function formatAge(months: number): string {
  if (months < 12) return `${months}mo`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  return rem > 0 ? `${years}y ${rem}mo` : `${years}y`;
}

type SwipeDir = "left" | "right" | "up" | null;

interface SwipeCardProps {
  puppy: Puppy;
  isTop: boolean;
  onSwipe: (dir: "left" | "right" | "up") => void;
  stackIndex: number;
}

function SwipeCard({ puppy, isTop, onSwipe, stackIndex }: SwipeCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [swipeHint, setSwipeHint] = useState<SwipeDir>(null);
  const startPos = useRef({ x: 0, y: 0 });

  const rotation = offset.x * 0.08;
  const opacity = isTop ? 1 : 1 - stackIndex * 0.08;
  const scale = 1 - stackIndex * 0.04;
  const translateY = stackIndex * 12;

  function onPointerDown(e: React.PointerEvent) {
    if (!isTop) return;
    setDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    cardRef.current?.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragging || !isTop) return;
    const dx = e.clientX - startPos.current.x;
    const dy = e.clientY - startPos.current.y;
    setOffset({ x: dx, y: dy });

    if (Math.abs(dx) > 40) {
      setSwipeHint(dx > 0 ? "right" : "left");
    } else if (dy < -60) {
      setSwipeHint("up");
    } else {
      setSwipeHint(null);
    }
  }

  function onPointerUp() {
    if (!dragging || !isTop) return;
    setDragging(false);

    const { x, y } = offset;
    if (x > 100) {
      onSwipe("right");
    } else if (x < -100) {
      onSwipe("left");
    } else if (y < -120) {
      onSwipe("up");
    } else {
      setOffset({ x: 0, y: 0 });
      setSwipeHint(null);
    }
  }

  const photoSeed = puppy.photo_url ?? `puppy-${puppy.id}`;

  return (
    <div
      ref={cardRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{
        transform: isTop
          ? `translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg)`
          : `scale(${scale}) translateY(${translateY}px)`,
        opacity,
        cursor: isTop ? (dragging ? "grabbing" : "grab") : "default",
        zIndex: 10 - stackIndex,
        transition: dragging ? "none" : "transform 0.35s ease, opacity 0.35s ease",
        touchAction: "none",
        userSelect: "none",
      }}
      className="absolute inset-0 rounded-3xl border border-border bg-card shadow-2xl overflow-hidden"
    >
      {/* Photo */}
      <div className="relative h-full w-full">
        <img
          src={`https://picsum.photos/seed/${encodeURIComponent(photoSeed)}/600/800`}
          alt={`${puppy.name} the ${puppy.breed}`}
          className="h-full w-full object-cover pointer-events-none"
          draggable={false}
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Swipe hint overlays */}
        {swipeHint === "right" && (
          <div className="absolute top-8 left-8 rotate-[-20deg] rounded-2xl border-4 border-green-400 px-5 py-2 animate-in fade-in duration-150">
            <span className="text-3xl font-extrabold text-green-400 tracking-widest">LIKE</span>
          </div>
        )}
        {swipeHint === "left" && (
          <div className="absolute top-8 right-8 rotate-[20deg] rounded-2xl border-4 border-red-400 px-5 py-2 animate-in fade-in duration-150">
            <span className="text-3xl font-extrabold text-red-400 tracking-widest">NOPE</span>
          </div>
        )}
        {swipeHint === "up" && (
          <div className="absolute top-8 left-1/2 -translate-x-1/2 rounded-2xl border-4 border-yellow-400 px-5 py-2 animate-in fade-in duration-150">
            <span className="text-3xl font-extrabold text-yellow-400 tracking-widest">SUPER ⭐</span>
          </div>
        )}

        {/* Info panel */}
        <div className="absolute bottom-0 left-0 right-0 p-6 space-y-2">
          {/* Name + Age */}
          <div className="flex items-end gap-3">
            <h2 className="text-4xl font-bold text-white leading-none">{puppy.name}</h2>
            <span className="text-2xl font-semibold text-white/80 pb-0.5">{formatAge(puppy.age_months)}</span>
            <span className="text-xl pb-0.5">{GENDER_EMOJI[puppy.gender] ?? "🐾"}</span>
          </div>

          {/* Breed + location */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/90 text-primary-foreground px-3 py-1 text-xs font-semibold">
              {puppy.breed}
            </span>
            <span className="rounded-full bg-white/20 text-white px-3 py-1 text-xs font-medium backdrop-blur-sm">
              {SIZE_LABELS[puppy.size] ?? puppy.size}
            </span>
            {puppy.is_vaccinated && (
              <span className="rounded-full bg-green-500/80 text-white px-3 py-1 text-xs font-medium backdrop-blur-sm">
                💉 Vaccinated
              </span>
            )}
            {puppy.location && (
              <span className="rounded-full bg-white/20 text-white px-3 py-1 text-xs font-medium backdrop-blur-sm">
                📍 {puppy.location}
              </span>
            )}
          </div>

          {/* Bio */}
          {puppy.bio && (
            <p className="text-white/90 text-sm leading-relaxed line-clamp-2">{puppy.bio}</p>
          )}

          {/* Owner */}
          <p className="text-white/60 text-xs">Owner: {puppy.owner_name}</p>
        </div>
      </div>
    </div>
  );
}

interface MatchOverlayProps {
  currentPuppy: Puppy;
  matchedPuppy: Puppy;
  onClose: () => void;
}

function MatchOverlay({ currentPuppy, matchedPuppy, onClose }: MatchOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-400">
      <div className="relative flex flex-col items-center gap-6 px-6 text-center animate-in zoom-in-90 slide-in-from-bottom-8 duration-500">
        {/* Title */}
        <div className="space-y-1">
          <p className="text-primary text-sm font-semibold tracking-widest uppercase">It's a Pawfect Match!</p>
          <h2 className="text-5xl font-extrabold text-white drop-shadow-lg">🐾 Match! 🐾</h2>
        </div>

        {/* Avatar pair */}
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src="https://picsum.photos/seed/current-user-dog/200/200"
              alt="Your puppy"
              className="h-28 w-28 rounded-full border-4 border-primary object-cover shadow-xl"
            />
          </div>
          <span className="text-5xl animate-bounce">💕</span>
          <div className="relative">
            <img
              src={`https://picsum.photos/seed/${encodeURIComponent(matchedPuppy.photo_url ?? matchedPuppy.id)}/200/200`}
              alt={`${matchedPuppy.name}`}
              className="h-28 w-28 rounded-full border-4 border-primary object-cover shadow-xl"
            />
          </div>
        </div>

        <p className="text-white/80 text-lg">
          <span className="font-bold text-white">{matchedPuppy.name}</span> wants to be friends!
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground active:scale-95 transition-transform shadow-lg hover:opacity-90"
          >
            Send a Woof! 🐶
          </button>
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-border bg-card/60 px-6 py-3 font-semibold text-foreground active:scale-95 transition-transform hover:bg-muted"
          >
            Keep Swiping
          </button>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [puppies, setPuppies] = useState<Puppy[]>(DEMO_PUPPIES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipedCards, setSwipedCards] = useState<{ id: string; dir: "left" | "right" | "up" }[]>([]);
  const [match, setMatch] = useState<Puppy | null>(null);
  const [lastAction, setLastAction] = useState<"left" | "right" | "up" | null>(null);
  const [exitingCard, setExitingCard] = useState<{ id: string; dir: "left" | "right" | "up" } | null>(null);

  const visiblePuppies = puppies.slice(currentIndex, currentIndex + 3);
  const hasMore = currentIndex < puppies.length;

  function handleSwipe(dir: "left" | "right" | "up") {
    const current = puppies[currentIndex];
    if (!current) return;

    setLastAction(dir);
    setExitingCard({ id: current.id, dir });

    setTimeout(() => {
      setExitingCard(null);
      setSwipedCards((prev) => [...prev, { id: current.id, dir }]);
      setCurrentIndex((i) => i + 1);

      // Simulate match: 40% chance on like/superlike
      if ((dir === "right" || dir === "up") && Math.random() < 0.4) {
        setMatch(current);
      }
    }, 350);
  }

  function handleUndo() {
    if (currentIndex === 0) return;
    setCurrentIndex((i) => i - 1);
    setSwipedCards((prev) => prev.slice(0, -1));
    setLastAction(null);
  }

  const actionHint =
    lastAction === "right"
      ? "Liked! 💚"
      : lastAction === "left"
      ? "Noped 💔"
      : lastAction === "up"
      ? "Super Like! ⭐"
      : null;

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-md mx-auto px-4 py-8 flex flex-col items-center gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Page header */}
        <div className="text-center space-y-1 w-full">
          <h1 className="text-2xl font-bold text-foreground">Find a Playdate 🐾</h1>
          <p className="text-sm text-muted-foreground">Swipe right to like · left to skip · up to super like</p>
        </div>

        {/* Action feedback */}
        {actionHint && (
          <div
            key={actionHint}
            className="text-sm font-semibold text-muted-foreground animate-in fade-in slide-in-from-top-2 duration-300"
          >
            {actionHint}
          </div>
        )}

        {/* Card deck */}
        <div className="relative w-full" style={{ height: 520 }}>
          {hasMore ? (
            <>
              {visiblePuppies
                .slice()
                .reverse()
                .map((puppy, reverseIdx) => {
                  const stackIndex = visiblePuppies.length - 1 - reverseIdx;
                  const isTop = stackIndex === 0;

                  // Apply exit animation styles
                  let exitStyle: React.CSSProperties = {};
                  if (exitingCard && exitingCard.id === puppy.id) {
                    const dx =
                      exitingCard.dir === "right"
                        ? 600
                        : exitingCard.dir === "left"
                        ? -600
                        : 0;
                    const dy = exitingCard.dir === "up" ? -600 : 0;
                    const rot =
                      exitingCard.dir === "right" ? 30 : exitingCard.dir === "left" ? -30 : 0;
                    exitStyle = {
                      transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`,
                      opacity: 0,
                      transition: "transform 0.35s ease, opacity 0.35s ease",
                      zIndex: 20,
                      pointerEvents: "none",
                    };
                  }

                  return (
                    <div
                      key={puppy.id}
                      style={exitStyle.transform ? exitStyle : undefined}
                      className="absolute inset-0"
                    >
                      <SwipeCard
                        puppy={puppy}
                        isTop={isTop && !exitingCard}
                        onSwipe={handleSwipe}
                        stackIndex={stackIndex}
                      />
                    </div>
                  );
                })}
            </>
          ) : (
            /* Empty state */
            <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-border bg-card text-center p-8 space-y-4 shadow-sm">
              <span className="text-6xl">🐾</span>
              <h3 className="text-xl font-bold text-foreground">You've seen them all!</h3>
              <p className="text-sm text-muted-foreground">
                No more puppies for now. Check back later for new friends!
              </p>
              <button
                onClick={() => {
                  setCurrentIndex(0);
                  setSwipedCards([]);
                  setLastAction(null);
                }}
                className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground active:scale-95 transition-transform hover:opacity-90 shadow-md"
              >
                Start Over 🔄
              </button>
            </div>
          )}
        </div>

        {/* Action buttons */}
        {hasMore && (
          <div className="flex items-center gap-4">
            {/* Nope */}
            <button
              onClick={() => handleSwipe("left")}
              disabled={!!exitingCard}
              className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-red-400/50 bg-card shadow-md text-2xl active:scale-95 transition-all hover:border-red-400 hover:scale-105 disabled:opacity-50"
              aria-label="Dislike"
            >
              ✕
            </button>

            {/* Undo */}
            <button
              onClick={handleUndo}
              disabled={currentIndex === 0 || !!exitingCard}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card shadow-sm text-lg active:scale-95 transition-all hover:border-primary hover:scale-105 disabled:opacity-30"
              aria-label="Undo last swipe"
            >
              ↩
            </button>

            {/* Super like */}
            <button
              onClick={() => handleSwipe("up")}
              disabled={!!exitingCard}
              className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-yellow-400/50 bg-card shadow-md text-xl active:scale-95 transition-all hover:border-yellow-400 hover:scale-105 disabled:opacity-50"
              aria-label="Super like"
            >
              ⭐
            </button>

            {/* Like */}
            <button
              onClick={() => handleSwipe("right")}
              disabled={!!exitingCard}
              className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-green-400/50 bg-card shadow-md text-2xl active:scale-95 transition-all hover:border-green-400 hover:scale-105 disabled:opacity-50"
              aria-label="Like"
            >
              🐾
            </button>
          </div>
        )}

        {/* Progress */}
        {hasMore && (
          <div className="flex items-center gap-2">
            {puppies.map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i < currentIndex
                    ? "w-3 bg-muted-foreground/40"
                    : i === currentIndex
                    ? "w-6 bg-primary"
                    : "w-3 bg-muted-foreground/20"
                )}
              />
            ))}
          </div>
        )}

        {/* Stats row */}
        <div className="flex gap-6 text-center">
          <div className="space-y-0.5">
            <p className="text-xl font-bold text-foreground">
              {swipedCards.filter((s) => s.dir === "right" || s.dir === "up").length}
            </p>
            <p className="text-xs text-muted-foreground">Likes</p>
          </div>
          <div className="w-px bg-border" />
          <div className="space-y-0.5">
            <p className="text-xl font-bold text-foreground">
              {swipedCards.filter((s) => s.dir === "left").length}
            </p>
            <p className="text-xs text-muted-foreground">Skipped</p>
          </div>
          <div className="w-px bg-border" />
          <div className="space-y-0.5">
            <p className="text-xl font-bold text-foreground">
              {puppies.length - currentIndex}
            </p>
            <p className="text-xs text-muted-foreground">Remaining</p>
          </div>
        </div>
      </div>

      {/* Match overlay */}
      {match && (
        <MatchOverlay
          currentPuppy={DEMO_PUPPIES[0]}
          matchedPuppy={match}
          onClose={() => setMatch(null)}
        />
      )}
    </main>
  );
}