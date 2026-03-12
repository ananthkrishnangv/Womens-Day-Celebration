'use client';

import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

export default function AtomBurst() {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; size: number; color: string; duration: number; delay: number }[]>([]);

  useEffect(() => {
    const colors = ['#FF9933', '#FFFFFF', '#138808', '#000080']; // Saffron, White, Green, Navy Blue
    const newParticles = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 1000,
      y: (Math.random() - 0.5) * 1000,
      size: Math.random() * 10 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      duration: Math.random() * 2 + 2,
      delay: Math.random() * 2,
    }));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setParticles(newParticles);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none flex items-center justify-center z-0">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            backgroundColor: particle.color,
            width: particle.size,
            height: particle.size,
            boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`,
          }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{
            x: particle.x,
            y: particle.y,
            scale: [0, 1.5, 0],
            opacity: [1, 0.8, 0],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            repeatType: 'loop',
            ease: 'easeOut',
            delay: particle.delay,
          }}
        />
      ))}
      {/* Central Atom Core */}
      <motion.div
        className="absolute rounded-full bg-yellow-400"
        style={{ width: 40, height: 40, boxShadow: '0 0 40px #FFD700' }}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      {/* Orbits */}
      {[0, 60, 120].map((rotation, i) => (
        <motion.div
          key={`orbit-${i}`}
          className="absolute rounded-full border border-white/20"
          style={{ width: 300, height: 100, transform: `rotate(${rotation}deg)` }}
          animate={{ rotate: rotation + 360 }}
          transition={{ duration: 10 + i * 2, repeat: Infinity, ease: 'linear' }}
        />
      ))}
    </div>
  );
}
