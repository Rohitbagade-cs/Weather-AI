'use client';

import React, { useEffect, useRef } from 'react';

interface WeatherBgProps {
  riskLevel: 'Safe' | 'Moderate' | 'High' | 'Extreme';
  rainProbability?: number;
}

export function WeatherBg({ riskLevel, rainProbability = 50 }: WeatherBgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Dynamic config based on Risk Level
    let maxDrops = 100;
    let speedY = 5;
    let speedX = -1;
    let dropColor = 'rgba(174, 194, 224, 0.15)';
    let lightningChance = 0; // 0 to 1

    if (riskLevel === 'Safe') {
      maxDrops = 40;
      speedY = 3;
      speedX = 0;
      dropColor = 'rgba(174, 194, 224, 0.1)';
    } else if (riskLevel === 'Moderate') {
      maxDrops = 120;
      speedY = 6;
      speedX = -0.5;
      dropColor = 'rgba(156, 185, 224, 0.2)';
    } else if (riskLevel === 'High') {
      maxDrops = 300;
      speedY = 10;
      speedX = -2;
      dropColor = 'rgba(110, 150, 200, 0.25)';
      lightningChance = 0.003;
    } else if (riskLevel === 'Extreme') {
      maxDrops = 500;
      speedY = 15;
      speedX = -4;
      dropColor = 'rgba(90, 130, 190, 0.35)';
      lightningChance = 0.008;
    }

    interface Drop {
      x: number;
      y: number;
      len: number;
      speed: number;
      weight: number;
    }

    const drops: Drop[] = [];

    // Create particles
    for (let i = 0; i < maxDrops; i++) {
      drops.push({
        x: Math.random() * width,
        y: Math.random() * height - height,
        len: Math.random() * 15 + 5,
        speed: Math.random() * speedY + speedY / 2,
        weight: Math.random() * 1 + 0.5
      });
    }

    let isFlashing = false;
    let flashTimer = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Handle lightning flash
      if (lightningChance > 0 && Math.random() < lightningChance && !isFlashing) {
        isFlashing = true;
        flashTimer = Math.floor(Math.random() * 5) + 3; // flash for 3-8 frames
      }

      if (isFlashing && flashTimer > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.07 * (flashTimer % 2 === 0 ? 1 : 0.4)})`;
        ctx.fillRect(0, 0, width, height);
        flashTimer--;
        if (flashTimer <= 0) {
          isFlashing = false;
        }
      }

      // Draw and update drops
      ctx.strokeStyle = dropColor;
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';

      ctx.beginPath();
      for (let i = 0; i < drops.length; i++) {
        const p = drops[i];
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + speedX, p.y + p.len);

        // Update position
        p.y += p.speed;
        p.x += speedX;

        // Reset if off-screen
        if (p.y > height) {
          p.y = -p.len;
          p.x = Math.random() * width;
          p.speed = Math.random() * speedY + speedY / 2;
        }
        if (p.x < 0) {
          p.x = width;
        }
      }
      ctx.stroke();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [riskLevel]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-1000"
      style={{ opacity: 0.8 }}
    />
  );
}
