export const easeOut = [0.16, 1, 0.3, 1] as const;

export const springSnappy = { type: 'spring' as const, stiffness: 420, damping: 28, mass: 0.7 };
export const springSoft = { type: 'spring' as const, stiffness: 180, damping: 24, mass: 0.9 };

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: easeOut } },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6, ease: easeOut } },
};

export const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } },
};

export const viewportOnce = { once: true, margin: '-12% 0px -8% 0px', amount: 0.25 as const };
