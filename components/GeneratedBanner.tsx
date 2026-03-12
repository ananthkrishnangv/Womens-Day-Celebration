'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

export default function GeneratedBanner() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBanner = async () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
        
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [
              {
                text: "A beautiful, vibrant, and festive banner for International Women's Day celebration in India. It should feature traditional Indian motifs like rangoli, diyas, or floral patterns (marigold), with a mix of saffron, white, and green colors. The style should be elegant, celebratory, and culturally rich.",
              },
            ],
          },
          config: {
            imageConfig: {
              aspectRatio: '16:9',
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
        console.error('Failed to generate banner', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBanner();
  }, []);

  if (loading) {
    return (
      <div className="w-full aspect-video bg-slate-100 rounded-3xl flex flex-col items-center justify-center text-slate-400 border border-slate-200">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p className="text-sm font-medium">Generating AI Banner...</p>
      </div>
    );
  }

  if (!imageUrl) {
    return (
      <div className="w-full aspect-video bg-slate-100 rounded-3xl flex items-center justify-center text-slate-400 border border-slate-200">
        <p>Failed to load banner</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="relative w-full aspect-video rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
    >
      <Image
        src={imageUrl}
        alt="AI Generated Women's Day Banner"
        fill
        className="object-cover"
        unoptimized
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
      </div>
    </motion.div>
  );
}
