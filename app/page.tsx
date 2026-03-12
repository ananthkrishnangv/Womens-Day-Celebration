'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import AtomBurst from '@/components/AtomBurst';
import GeneratedBanner from '@/components/GeneratedBanner';
import GeneratedPoster from '@/components/GeneratedPoster';
import { Trophy, Calendar, Users, Award, ChevronDown } from 'lucide-react';

type Event = { id: number; name: string; year: number };
type Winner = { id: number; event_id: number; game_name: string; winner_name: string; position: string };
type GalleryImage = { id: number; url: string; title: string };
type Content = Record<string, string>;

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [winners, setWinners] = useState<Winner[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [content, setContent] = useState<Content>({});
  const [selectedEvent, setSelectedEvent] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/data')
      .then((res) => res.json())
      .then((data) => {
        setEvents(data.events);
        setWinners(data.winners);
        setGallery(data.gallery || []);
        setContent(data.content || {});
        if (data.events.length > 0) {
          setSelectedEvent(data.events[0].id);
        }
      });
  }, []);

  const filteredWinners = winners.filter((w) => w.event_id === selectedEvent);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 text-white">
        <AtomBurst />
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-6 flex justify-center"
          >
            <div className="bg-white/10 backdrop-blur-md px-6 py-2 rounded-full border border-white/20 text-sm font-medium tracking-wider uppercase text-emerald-300">
              CSIR-SERC Chennai
            </div>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold mb-6 tracking-tight"
          >
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-white to-green-400">
              {content.hero_title || "Women's Day"}
            </span>
            <br /> Celebration
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-lg md:text-2xl text-slate-300 mb-10 max-w-2xl mx-auto font-light"
          >
            {content.hero_subtitle || "Honoring the strength, resilience, and achievements of women at the Structural Engineering Research Centre."}
          </motion.p>
          
          <motion.a
            href="#winners"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="inline-flex items-center gap-2 bg-white text-indigo-900 px-8 py-4 rounded-full font-semibold hover:bg-indigo-50 transition-colors shadow-lg shadow-white/10"
          >
            View Competition Winners
            <ChevronDown className="w-5 h-5" />
          </motion.a>
        </div>
        
        {/* Decorative Indian Flag Colors at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-2 flex">
          <div className="flex-1 bg-[#FF9933]"></div>
          <div className="flex-1 bg-white"></div>
          <div className="flex-1 bg-[#138808]"></div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 px-4 bg-white text-center">
        <div className="max-w-3xl mx-auto">
          <p className="text-xl text-slate-700 leading-relaxed italic">
            &quot;{content.about_text || "CSIR-SERC celebrates the indomitable spirit of Nari Shakti. Join us as we honor the incredible women who contribute to science, engineering, and our community."}&quot;
          </p>
        </div>
      </section>

      {/* AI Generated Banner Section */}
      <section className="py-24 px-4 bg-slate-50" id="ai-banner">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">A Tribute to Nari Shakti</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">An AI-generated masterpiece celebrating the spirit of Indian women, blending tradition with modern technology.</p>
          </div>
          <GeneratedBanner />
        </div>
      </section>

      {/* AI Generated Posters Section */}
      <section className="py-24 px-4 bg-white" id="ai-posters">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Celebrating Indian Women</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-4xl mx-auto">
            <GeneratedPoster 
              title="Women in Science" 
              prompt="A vibrant poster celebrating Indian women in science and engineering. Featuring a diverse group of Indian women professionals in traditional and modern attire, with a background of structural engineering elements and Indian cultural motifs. Saffron, white, and green color palette." 
            />
            <GeneratedPoster 
              title="Nari Shakti" 
              prompt="An artistic poster for Nari Shakti (Women Empowerment) in India. Featuring a powerful silhouette of an Indian woman with a mandala background, decorated with marigold flowers and traditional Indian art styles." 
            />
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-24 px-4 bg-slate-50" id="gallery">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Gallery</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Glimpses of joy, unity, and empowerment from our Women&apos;s Day events.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {gallery.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 3) * 0.1 }}
                className="group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 aspect-[4/3]"
              >
                <Image
                  src={item.url}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                  <h3 className="text-white font-medium text-lg">{item.title}</h3>
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <a href="https://serc.res.in/gallery" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-indigo-600 font-medium hover:text-indigo-800 transition-colors">
              View Full Gallery on SERC Website
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </a>
          </div>
        </div>
      </section>

      {/* Winners Section */}
      <section className="py-24 px-4 bg-white" id="winners">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Competition Winners</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Celebrating the champions of various games and events conducted during Women&apos;s Day.</p>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            {/* Event Selector */}
            <div className="flex overflow-x-auto border-b border-slate-100 p-2 scrollbar-hide">
              {events.map((event) => (
                <button
                  key={event.id}
                  onClick={() => setSelectedEvent(event.id)}
                  className={`flex-shrink-0 px-6 py-3 rounded-xl font-medium text-sm transition-all ${
                    selectedEvent === event.id
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {event.name}
                </button>
              ))}
            </div>

            {/* Winners List */}
            <div className="p-8">
              {filteredWinners.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Trophy className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No winners announced yet for this event.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {filteredWinners.map((winner, i) => (
                    <motion.div
                      key={winner.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-6 p-4 rounded-2xl border border-slate-100 hover:border-indigo-100 hover:shadow-md transition-all bg-white group"
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                        winner.position.toLowerCase().includes('1') || winner.position.toLowerCase().includes('first')
                          ? 'bg-yellow-100 text-yellow-700'
                          : winner.position.toLowerCase().includes('2') || winner.position.toLowerCase().includes('second')
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        {winner.position.replace(/[^0-9]/g, '') || winner.position.charAt(0)}
                      </div>
                      
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-slate-900">{winner.winner_name}</h4>
                        <p className="text-sm text-slate-500 flex items-center gap-1">
                          <Award className="w-4 h-4" />
                          {winner.game_name}
                        </p>
                      </div>
                      
                      <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                        {winner.position} Place
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <p className="mb-4">CSIR - Structural Engineering Research Centre</p>
          <p className="text-sm">CSIR Campus, Taramani, Chennai - 600 113</p>
          <div className="mt-8 pt-8 border-t border-slate-800 flex justify-center gap-4 text-sm">
            <a href="/admin" className="hover:text-white transition-colors">Admin Login</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
