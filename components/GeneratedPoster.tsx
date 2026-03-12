'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

export default function GeneratedPoster({ prompt, title }: { prompt: string, title: string }) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPoster = async () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
        
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [
              {
                text: prompt,
              },
            ],
          },
          config: {
            imageConfig: {
              aspectRatio: '3:4',
              imageSize: '1K',
            },
          },
        });

        let base64EncodeString = '';
        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData?.data) {
            base64EncodeString = part.inlineData.data;
            break;
          }
        }

        if (base64EncodeString) {
          setImageUrl(`data:image/png;base64,${base64EncodeString}`);
        }
      } catch (error) {
        console.error('Failed to generate poster', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPoster();
  }, [prompt]);

  if (loading) {
    return (
      <div className="w-full aspect-[3/4] bg-slate-100 rounded-3xl flex flex-col items-center justify-center text-slate-400 border border-slate-200">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p className="text-sm font-medium text-center px-4">Generating AI Poster...<br/><span className="text-xs opacity-70">{title}</span></p>
      </div>
    );
  }

  if (!imageUrl) {
    return (
      <div className="w-full aspect-[3/4] bg-slate-100 rounded-3xl flex items-center justify-center text-slate-400 border border-slate-200">
        <p>Failed to load poster</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="relative w-full aspect-[3/4] rounded-3xl overflow-hidden shadow-xl border-4 border-white group"
    >
      <Image
        src={imageUrl}
        alt={title}
        fill
        className="object-cover group-hover:scale-105 transition-transform duration-700"
        unoptimized
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
        <div>
          <h3 className="text-white font-bold text-xl mb-1">{title}</h3>
        </div>
      </div>
    </motion.div>
  );
}
