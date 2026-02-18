"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface Puppy {
  id: string;
  name: string;
  breed: string;
  photo_url?: string | null;
}

interface MatchModalProps {
  isOpen: boolean;
  currentPuppy: Puppy | null;
  matchedPuppy: Puppy | null;
  onKeepSwiping: () => void;
  onViewMatches: () => void;
}

function ConfettiPiece({ index }: { index: number }) {
  const colors = [
    "bg-primary",
    "bg-pink-400",
    "bg-yellow-400",
    "bg-purple-400",
    "bg-emerald-400",
    "bg-orange-400",
  ];
  const color = colors[index % colors.length];
  const left = `${(index * 7.3) % 100}%`;
  const delay = `${(index * 0.15) % 2}s`;
  const duration = `${2.5 + (index % 3) * 0.5}s`;
  const size = index % 3 === 0 ? "w-3 h-3 rounded-full" : index % 3 === 1 ? "w-2 h-4 rounded-sm" : "w-4 h-2 rounded-sm";

  return (
    <div
      className={cn("absolute top-0 opacity-0", color, size)}
      style={{
        left,
        animationName: "confettiFall",
        animationDuration: duration,
        animationDelay: delay,
        animationTimingFunction: "ease-in",
        animationIterationCount: "infinite",
        animationFillMode: "both",
        transform: `rotate(${index * 37}deg)`,
      }}
    />
  );
}

function PuppyAvatar({
  puppy,
  side,
}: {
  puppy: Puppy;
  side: "left" | "right";
}) {
  const seed = puppy.photo_url
    ? null
    : `puppy-${puppy.id || puppy.name}`;

  const imageUrl =
    puppy.photo_url ||
    `https://picsum.photos/seed/${seed}/400/400`;

  return (
    <div
      className={cn(
        "relative flex flex-col items-center gap-3",
        "animate-in fade-in zoom-in-75 duration-700",
        side === "left" ? "slide-in-from-left-8" : "slide-in-from-right-8"
      )}
      style={{ animationDelay: side === "left" ? "0.3s" : "0.5s", animationFillMode: "both" }}
    >
      {/* Glowing ring */}
      <div className="relative">
        <div
          className={cn(
            "absolute inset-0 rounded-full blur-md opacity-60",
            side === "left" ? "bg-primary" : "bg-pink-500"
          )}
          style={{ transform: "scale(1.15)" }}
        />
        <div
          className={cn(
            "relative w-32 h-32 md:w-40 md:h-40 rounded-full",
            "border-4 border-background overflow-hidden",
            "shadow-2xl",
            "ring-4",
            side === "left" ? "ring-primary/60" : "ring-pink-500/60"
          )}
        >
          <img
            src={imageUrl}
            alt={`${puppy.name} the ${puppy.breed}`}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Heart badge */}
        <div
          className={cn(
            "absolute -bottom-2 -right-2 w-8 h-8 rounded-full",
            "bg-card border-2 border-border",
            "flex items-center justify-center",
            "shadow-lg text-base"
          )}
        >
          {side === "left" ? "🐶" : "❤️"}
        </div>
      </div>

      {/* Name */}
      <p
        className="text-foreground font-bold text-lg md:text-xl tracking-tight"
        style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
      >
        {puppy.name}
      </p>
      <p className="text-muted-foreground text-sm -mt-2">{puppy.breed}</p>
    </div>
  );
}

export default function MatchModal({
  isOpen,
  currentPuppy,
  matchedPuppy,
  onKeepSwiping,
  onViewMatches,
}: MatchModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close on overlay click
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === overlayRef.current) {
      onKeepSwiping();
    }
  };

  if (!isOpen || !currentPuppy || !matchedPuppy) return null;

  return (
    <>
      {/* Inject keyframes via style tag */}
      <style>{`
        @keyframes confettiFall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        @keyframes matchTextPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes heartBeat {
          0%, 100% { transform: scale(1); }
          14% { transform: scale(1.3); }
          28% { transform: scale(1); }
          42% { transform: scale(1.3); }
          70% { transform: scale(1); }
        }
        @keyframes sparkle {
          0%, 100% { opacity: 0; transform: scale(0) rotate(0deg); }
          50% { opacity: 1; transform: scale(1) rotate(180deg); }
        }
      `}</style>

      {/* Backdrop */}
      <div
        ref={overlayRef}
        onClick={handleOverlayClick}
        className={cn(
          "fixed inset-0 z-50 flex items-center justify-center p-4",
          "bg-background/80 backdrop-blur-xl",
          "animate-in fade-in duration-300"
        )}
      >
        {/* Confetti layer */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 24 }, (_, i) => (
            <ConfettiPiece key={i} index={i} />
          ))}
        </div>

        {/* Sparkle decorations */}
        {["top-16 left-16", "top-24 right-20", "bottom-32 left-24", "bottom-20 right-16"].map(
          (pos, i) => (
            <div
              key={i}
              className={`absolute ${pos} text-2xl pointer-events-none`}
              style={{
                animationName: "sparkle",
                animationDuration: `${1.5 + i * 0.4}s`,
                animationDelay: `${i * 0.3}s`,
                animationIterationCount: "infinite",
                animationTimingFunction: "ease-in-out",
              }}
            >
              ✨
            </div>
          )
        )}

        {/* Modal card */}
        <div
          className={cn(
            "relative w-full max-w-lg",
            "bg-card border border-border rounded-3xl",
            "shadow-2xl overflow-hidden",
            "animate-in fade-in slide-in-from-bottom-8 zoom-in-95 duration-500"
          )}
        >
          {/* Top gradient banner */}
          <div
            className="h-2 w-full"
            style={{
              background:
                "linear-gradient(90deg, var(--color-primary), #ec4899, #f97316, var(--color-primary))",
              backgroundSize: "200% 100%",
              animation: "gradientShift 3s linear infinite",
            }}
          />

          {/* Content */}
          <div className="px-6 pt-8 pb-10 flex flex-col items-center gap-8">
            {/* Header text */}
            <div className="text-center space-y-2 animate-in fade-in slide-in-from-top-4 duration-500">
              <div
                className="text-5xl"
                style={{
                  animationName: "heartBeat",
                  animationDuration: "1.5s",
                  animationIterationCount: "infinite",
                  display: "inline-block",
                }}
              >
                🐾
              </div>
              <h1
                className="text-4xl md:text-5xl font-extrabold text-primary leading-tight"
                style={{
                  fontFamily: "var(--font-plus-jakarta-sans)",
                  animationName: "matchTextPulse",
                  animationDuration: "2s",
                  animationIterationCount: "infinite",
                  animationTimingFunction: "ease-in-out",
                  display: "block",
                  textShadow: "0 0 40px color-mix(in srgb, var(--color-primary) 40%, transparent)",
                }}
              >
                It&apos;s a Match!
              </h1>
              <p
                className="text-muted-foreground text-base md:text-lg"
                style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
              >
                <span className="text-foreground font-semibold">{currentPuppy.name}</span>
                {" and "}
                <span className="text-foreground font-semibold">{matchedPuppy.name}</span>
                {" want to play! 🎉"}
              </p>
            </div>

            {/* Puppy avatars */}
            <div className="flex items-center justify-center gap-4 md:gap-8 w-full">
              <PuppyAvatar puppy={currentPuppy} side="left" />

              {/* Center heart */}
              <div
                className="flex flex-col items-center gap-1"
                style={{
                  animationName: "heartBeat",
                  animationDuration: "1.2s",
                  animationIterationCount: "infinite",
                }}
              >
                <span className="text-4xl md:text-5xl drop-shadow-lg">❤️</span>
                <div className="flex gap-0.5">
                  <span className="text-xs">🐾</span>
                  <span className="text-xs">🐾</span>
                </div>
              </div>

              <PuppyAvatar puppy={matchedPuppy} side="right" />
            </div>

            {/* Fun fact badge */}
            <div
              className={cn(
                "flex items-center gap-2 px-4 py-2.5",
                "bg-muted border border-border rounded-2xl",
                "animate-in fade-in slide-in-from-bottom-4 duration-700"
              )}
              style={{ animationDelay: "0.8s", animationFillMode: "both" }}
            >
              <span className="text-lg">🦴</span>
              <p className="text-sm text-muted-foreground" style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}>
                Start planning your puppy playdate!
              </p>
            </div>

            {/* Action buttons */}
            <div
              className="flex flex-col sm:flex-row gap-3 w-full animate-in fade-in slide-in-from-bottom-4 duration-700"
              style={{ animationDelay: "1s", animationFillMode: "both" }}
            >
              <button
                onClick={onViewMatches}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2",
                  "bg-primary text-primary-foreground",
                  "rounded-xl px-6 py-3.5 font-bold text-base",
                  "hover:opacity-90 active:scale-95 transition-all duration-200",
                  "shadow-lg shadow-primary/30",
                  "hover:shadow-xl hover:shadow-primary/40"
                )}
                style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
              >
                <span className="text-lg">💬</span>
                View Matches
              </button>

              <button
                onClick={onKeepSwiping}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2",
                  "bg-muted text-foreground border border-border",
                  "rounded-xl px-6 py-3.5 font-bold text-base",
                  "hover:bg-card active:scale-95 transition-all duration-200",
                  "hover:shadow-md"
                )}
                style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
              >
                <span className="text-lg">🐶</span>
                Keep Swiping
              </button>
            </div>
          </div>

          {/* Bottom gradient bar */}
          <div
            className="h-1 w-full opacity-50"
            style={{
              background:
                "linear-gradient(90deg, #ec4899, var(--color-primary), #f97316)",
            }}
          />
        </div>
      </div>

      {/* Extra gradient keyframe */}
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
      `}</style>
    </>
  );
}