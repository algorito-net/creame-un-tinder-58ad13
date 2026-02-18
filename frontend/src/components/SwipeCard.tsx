"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useMotionValue, useTransform, useAnimation, PanInfo } from "framer-motion";
import { cn } from "@/lib/utils";

export interface Puppy {
  id: string;
  name: string;
  breed: string;
  age_months: number;
  gender?: "male" | "female" | "unknown";
  size?: "tiny" | "small" | "medium" | "large" | "giant";
  bio?: string;
  photo_url?: string;
  owner_name?: string;
  location?: string;
  is_vaccinated?: boolean;
  is_neutered?: boolean;
}

interface SwipeCardProps {
  puppy: Puppy;
  onLike: (id: string) => void;
  onPass: (id: string) => void;
  onSuperlike?: (id: string) => void;
  isTop?: boolean;
  stackIndex?: number;
}

function formatAge(months: number): string {
  if (months < 1) return "Newborn";
  if (months === 1) return "1 month";
  if (months < 12) return `${months} months`;
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  if (remainingMonths === 0) return years === 1 ? "1 year" : `${years} years`;
  return `${years}y ${remainingMonths}m`;
}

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

const SWIPE_THRESHOLD = 120;
const ROTATION_FACTOR = 0.08;

export default function SwipeCard({
  puppy,
  onLike,
  onPass,
  onSuperlike,
  isTop = false,
  stackIndex = 0,
}: SwipeCardProps) {
  const controls = useAnimation();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exitDirection, setExitDirection] = useState<"left" | "right" | "up" | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const rotate = useTransform(x, [-300, 0, 300], [-25, 0, 25]);
  const likeOpacity = useTransform(x, [20, 100], [0, 1]);
  const passOpacity = useTransform(x, [-100, -20], [1, 0]);
  const superlikeOpacity = useTransform(y, [-100, -20], [1, 0]);
  const cardOpacity = useTransform(
    x,
    [-400, -200, 0, 200, 400],
    [0, 1, 1, 1, 0]
  );

  const imageUrl = puppy.photo_url || `https://picsum.photos/seed/${puppy.id || puppy.name}/600/800`;

  const triggerLike = useCallback(async () => {
    if (isExiting) return;
    setIsExiting(true);
    setExitDirection("right");
    await controls.start({
      x: 600,
      y: -50,
      rotate: 20,
      opacity: 0,
      transition: { duration: 0.4, ease: "easeOut" },
    });
    onLike(puppy.id);
  }, [controls, onLike, puppy.id, isExiting]);

  const triggerPass = useCallback(async () => {
    if (isExiting) return;
    setIsExiting(true);
    setExitDirection("left");
    await controls.start({
      x: -600,
      y: -50,
      rotate: -20,
      opacity: 0,
      transition: { duration: 0.4, ease: "easeOut" },
    });
    onPass(puppy.id);
  }, [controls, onPass, puppy.id, isExiting]);

  const triggerSuperlike = useCallback(async () => {
    if (isExiting || !onSuperlike) return;
    setIsExiting(true);
    setExitDirection("up");
    await controls.start({
      y: -700,
      x: 0,
      rotate: 0,
      opacity: 0,
      transition: { duration: 0.4, ease: "easeOut" },
    });
    onSuperlike(puppy.id);
  }, [controls, onSuperlike, puppy.id, isExiting]);

  useEffect(() => {
    if (!isTop) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "l") triggerLike();
      if (e.key === "ArrowLeft" || e.key === "h") triggerPass();
      if (e.key === "ArrowUp" || e.key === "k") triggerSuperlike();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isTop, triggerLike, triggerPass, triggerSuperlike]);

  const handleDragEnd = useCallback(
    async (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      setIsDragging(false);
      const { offset, velocity } = info;
      const swipeX = Math.abs(offset.x) > SWIPE_THRESHOLD || Math.abs(velocity.x) > 500;
      const swipeUp = offset.y < -SWIPE_THRESHOLD || velocity.y < -500;

      if (swipeUp && Math.abs(offset.y) > Math.abs(offset.x)) {
        await triggerSuperlike();
      } else if (swipeX && offset.x > 0) {
        await triggerLike();
      } else if (swipeX && offset.x < 0) {
        await triggerPass();
      } else {
        // Snap back
        controls.start({
          x: 0,
          y: 0,
          rotate: 0,
          transition: { type: "spring", stiffness: 300, damping: 25 },
        });
      }
    },
    [controls, triggerLike, triggerPass, triggerSuperlike]
  );

  const stackOffset = stackIndex * 6;
  const stackRotate = stackIndex % 2 === 0 ? stackIndex * 1.5 : -(stackIndex * 1.5);

  return (
    <motion.div
      ref={cardRef}
      className="absolute inset-0 cursor-grab active:cursor-grabbing select-none"
      style={{
        x,
        y,
        rotate: isTop ? rotate : stackRotate,
        opacity: isTop ? cardOpacity : 1,
        zIndex: isTop ? 10 : 10 - stackIndex,
        top: stackOffset,
        scale: 1 - stackIndex * 0.04,
        originY: 0.5,
      }}
      animate={controls}
      drag={isTop && !isExiting ? true : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={handleDragEnd}
      whileDrag={{ cursor: "grabbing" }}
      initial={isTop ? { scale: 1, opacity: 1 } : undefined}
    >
      {/* Card */}
      <div
        className={cn(
          "relative w-full h-full rounded-3xl overflow-hidden border border-border",
          "bg-card shadow-2xl",
          isTop && "hover:shadow-[0_32px_64px_rgba(0,0,0,0.4)]",
          "transition-shadow duration-300"
        )}
      >
        {/* Photo */}
        <div className="absolute inset-0">
          <img
            src={imageUrl}
            alt={`${puppy.name} — ${puppy.breed}`}
            className="w-full h-full object-cover"
            draggable={false}
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/30 to-transparent" />
        </div>

        {/* LIKE Stamp */}
        {isTop && (
          <motion.div
            className="absolute top-10 left-8 z-20 pointer-events-none"
            style={{ opacity: likeOpacity, rotate: -15 }}
          >
            <div className="border-4 border-[color:var(--color-primary)] rounded-xl px-4 py-2">
              <span
                className="text-3xl font-extrabold text-primary tracking-widest uppercase"
                style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
              >
                WOOF! 🐾
              </span>
            </div>
          </motion.div>
        )}

        {/* PASS Stamp */}
        {isTop && (
          <motion.div
            className="absolute top-10 right-8 z-20 pointer-events-none"
            style={{ opacity: passOpacity, rotate: 15 }}
          >
            <div className="border-4 border-destructive rounded-xl px-4 py-2">
              <span
                className="text-3xl font-extrabold text-destructive tracking-widest uppercase"
                style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
              >
                PASS 👋
              </span>
            </div>
          </motion.div>
        )}

        {/* SUPERLIKE Stamp */}
        {isTop && onSuperlike && (
          <motion.div
            className="absolute top-10 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
            style={{ opacity: superlikeOpacity }}
          >
            <div className="border-4 border-[color:var(--color-accent,#f59e0b)] rounded-xl px-4 py-2">
              <span
                className="text-3xl font-extrabold tracking-widest uppercase"
                style={{
                  fontFamily: "var(--font-plus-jakarta-sans)",
                  color: "var(--color-accent, #f59e0b)",
                }}
              >
                SUPER ⭐
              </span>
            </div>
          </motion.div>
        )}

        {/* Info Panel */}
        <div className="absolute bottom-0 left-0 right-0 z-10 p-6 space-y-3">
          {/* Name & Age Row */}
          <div className="flex items-end gap-3 flex-wrap">
            <h2
              className="text-4xl font-bold text-foreground leading-none"
              style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
            >
              {puppy.name}
            </h2>
            <span
              className="text-2xl font-semibold text-muted-foreground leading-none pb-0.5"
              style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
            >
              {formatAge(puppy.age_months)}
            </span>
            {puppy.gender && puppy.gender !== "unknown" && (
              <span className="text-2xl pb-0.5">{GENDER_EMOJI[puppy.gender]}</span>
            )}
          </div>

          {/* Breed */}
          <p
            className="text-lg font-medium text-muted-foreground"
            style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
          >
            {puppy.breed}
          </p>

          {/* Badges row */}
          <div className="flex flex-wrap gap-2">
            {puppy.size && (
              <span className="rounded-full px-3 py-1 text-xs font-semibold bg-muted text-muted-foreground border border-border">
                {SIZE_LABELS[puppy.size]}
              </span>
            )}
            {puppy.is_vaccinated && (
              <span className="rounded-full px-3 py-1 text-xs font-semibold bg-muted text-muted-foreground border border-border">
                💉 Vaccinated
              </span>
            )}
            {puppy.is_neutered && (
              <span className="rounded-full px-3 py-1 text-xs font-semibold bg-muted text-muted-foreground border border-border">
                ✂️ Neutered
              </span>
            )}
            {puppy.location && (
              <span className="rounded-full px-3 py-1 text-xs font-semibold bg-muted text-muted-foreground border border-border">
                📍 {puppy.location}
              </span>
            )}
          </div>

          {/* Bio */}
          {puppy.bio && (
            <p
              className="text-sm text-muted-foreground leading-relaxed line-clamp-2"
              style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
            >
              {puppy.bio}
            </p>
          )}

          {/* Owner */}
          {puppy.owner_name && (
            <p
              className="text-xs text-muted-foreground"
              style={{ fontFamily: "var(--font-plus-jakarta-sans)" }}
            >
              Owner: {puppy.owner_name}
            </p>
          )}

          {/* Action Buttons — only on top card */}
          {isTop && (
            <div className="flex items-center justify-center gap-4 pt-2">
              {/* Pass Button */}
              <button
                onClick={triggerPass}
                disabled={isExiting}
                aria-label="Pass"
                className={cn(
                  "flex h-14 w-14 items-center justify-center rounded-full",
                  "bg-card border-2 border-border shadow-lg",
                  "text-2xl transition-all duration-200",
                  "hover:scale-110 hover:border-destructive hover:shadow-destructive/20 hover:shadow-xl",
                  "active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                ✕
              </button>

              {/* Superlike Button */}
              {onSuperlike && (
                <button
                  onClick={triggerSuperlike}
                  disabled={isExiting}
                  aria-label="Super Like"
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-full",
                    "bg-card border-2 border-border shadow-md",
                    "text-xl transition-all duration-200",
                    "hover:scale-110 hover:shadow-yellow-400/20 hover:shadow-xl",
                    "active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                >
                  ⭐
                </button>
              )}

              {/* Like Button */}
              <button
                onClick={triggerLike}
                disabled={isExiting}
                aria-label="Like"
                className={cn(
                  "flex h-14 w-14 items-center justify-center rounded-full",
                  "bg-primary border-2 border-primary shadow-lg",
                  "text-primary-foreground text-2xl transition-all duration-200",
                  "hover:scale-110 hover:shadow-primary/30 hover:shadow-xl",
                  "active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                🐾
              </button>
            </div>
          )}
        </div>

        {/* Drag direction hint overlay (subtle) */}
        {isTop && isDragging && (
          <div className="absolute inset-0 pointer-events-none z-5" />
        )}
      </div>

      {/* Keyboard hint */}
      {isTop && (
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 opacity-40">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-mono">←</kbd>
            Pass
          </span>
          {onSuperlike && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-mono">↑</kbd>
              Super
            </span>
          )}
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            Like
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-mono">→</kbd>
          </span>
        </div>
      )}
    </motion.div>
  );
}