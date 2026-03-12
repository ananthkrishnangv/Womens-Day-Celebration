'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Edit2, Save, X, ArrowLeft, Calendar, Trophy, Image as ImageIcon, FileText, LogOut, Lock } from 'lucide-react';
import imageCompression from 'browser-image-compression';

type Event = { id: number; name: string; year: number };
type Winner = { id: number; event_id: number; game_name: string; winner_name: string; position: string };
type GalleryImage = { id: number; url: string; title: string };
type Content = Record<string, string>;

export default function Admin() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<'events' | 'gallery' | 'content'>('events');

  const [events, setEvents] = useState<Event[]>([]);
  const [winners, setWinners] = useState<Winner[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [content, setContent] = useState<Content>({});
  const [loading, setLoading] = useState(true);

  // Form states - Events
  const [newEventName, setNewEventName] = useState('');
  const [newEventYear, setNewEventYear] = useState(new Date().getFullYear());
  const [newWinnerEventId, setNewWinnerEventId] = useState<number | ''>('');
  const [newWinnerGame, setNewWinnerGame] = useState('');
  const [newWinnerName, setNewWinnerName] = useState('');
  const [newWinnerPosition, setNewWinnerPosition] = useState('');
  const [editingEventId, setEditingEventId] = useState<number | null>(null);
  const [editEventName, setEditEventName] = useState('');
  const [editEventYear, setEditEventYear] = useState(0);

  // Form states - Gallery
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageTitle, setNewImageTitle] = useState('');

  // Form states - Content
  const [editContent, setEditContent] = useState<Content>({});

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'check' }),
      });
      const data = await res.json();
      setAuthenticated(data.authenticated);
      if (data.authenticated) {
        fetchData();
      } else {
        setLoading(false);
      }
    } catch (e) {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', username: loginUsername, password: loginPassword }),
    });
    const data = await res.json();
    if (data.success) {
      setAuthenticated(true);
      fetchData();
    } else {
      setLoginError(data.error || 'Login failed');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    });
    setAuthenticated(false);
  };

  const fetchData = async () => {
    setLoading(true);
    const res = await fetch('/api/data');
    const data = await res.json();
    setEvents(data.events);
    setWinners(data.winners);
    setGallery(data.gallery || []);
    setContent(data.content || {});
    setEditContent(data.content || {});
    if (data.events.length > 0 && newWinnerEventId === '') {
      setNewWinnerEventId(data.events[0].id);
    }
    setLoading(false);
  };

  // --- Event Handlers ---
  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventName) return;
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'addEvent', payload: { name: newEventName, year: newEventYear } }),
    });
    setNewEventName('');
    fetchData();
  };

  const handleUpdateEvent = async (id: number) => {
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'updateEvent', payload: { id, name: editEventName, year: editEventYear } }),
    });
    setEditingEventId(null);
    fetchData();
  };

  const handleDeleteEvent = async (id: number) => {
    if (!confirm('Are you sure? This will delete all winners for this event too.')) return;
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'deleteEvent', payload: { id } }),
    });
    fetchData();
  };

  const handleAddWinner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWinnerEventId || !newWinnerGame || !newWinnerName || !newWinnerPosition) return;
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'addWinner',
        payload: { event_id: newWinnerEventId, game_name: newWinnerGame, winner_name: newWinnerName, position: newWinnerPosition },
      }),
    });
    setNewWinnerGame('');
    setNewWinnerName('');
    setNewWinnerPosition('');
    fetchData();
  };

  const handleDeleteWinner = async (id: number) => {
    if (!confirm('Delete this winner?')) return;
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'deleteWinner', payload: { id } }),
    });
    fetchData();
  };

  // --- Gallery Handlers ---
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      const options = {
        maxSizeMB: 0.5,
        maxWidthOrHeight: 1024,
        useWebWorker: true
      };
      const compressedFile = await imageCompression(file, options);
      const reader = new FileReader();
      reader.readAsDataURL(compressedFile);
      reader.onloadend = () => {
        setNewImageUrl(reader.result as string);
      };
    } catch (error) {
      console.error('Error compressing image:', error);
      alert('Failed to compress image.');
    }
  };

  const handleAddGalleryImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImageUrl || !newImageTitle) return;
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'addGalleryImage', payload: { url: newImageUrl, title: newImageTitle } }),
    });
    setNewImageUrl('');
    setNewImageTitle('');
    fetchData();
  };

  const handleDeleteGalleryImage = async (id: number) => {
    if (!confirm('Delete this image?')) return;
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'deleteGalleryImage', payload: { id } }),
    });
    fetchData();
  };

  // --- Content Handlers ---
  const handleSaveContent = async (key: string) => {
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'updateContent', payload: { section_key: key, content_text: editContent[key] } }),
    });
    fetchData();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 max-w-md w-full">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
              <Lock className="w-8 h-8" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center text-slate-900 mb-2">Admin Login</h1>
          <p className="text-center text-slate-500 mb-8">Secure access to Women&apos;s Day Portal</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{loginError}</div>}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
              <input
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                required
              />
            </div>
            <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium">
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-slate-500">Manage portal content securely</p>
          </div>
          <div className="flex items-center gap-4">
            <a href="/" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium bg-indigo-50 px-4 py-2 rounded-lg transition-colors">
              <ArrowLeft className="w-4 h-4" /> View Site
            </a>
            <button onClick={handleLogout} className="flex items-center gap-2 text-red-600 hover:text-red-800 font-medium bg-red-50 px-4 py-2 rounded-lg transition-colors">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-slate-200 pb-px">
          <button
            onClick={() => setActiveTab('events')}
            className={`px-6 py-3 font-medium text-sm rounded-t-xl transition-colors ${activeTab === 'events' ? 'bg-white text-indigo-600 border-t border-l border-r border-slate-200' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`}
          >
            <div className="flex items-center gap-2"><Trophy className="w-4 h-4" /> Events & Winners</div>
          </button>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`px-6 py-3 font-medium text-sm rounded-t-xl transition-colors ${activeTab === 'gallery' ? 'bg-white text-indigo-600 border-t border-l border-r border-slate-200' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`}
          >
            <div className="flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Gallery</div>
          </button>
          <button
            onClick={() => setActiveTab('content')}
            className={`px-6 py-3 font-medium text-sm rounded-t-xl transition-colors ${activeTab === 'content' ? 'bg-white text-indigo-600 border-t border-l border-r border-slate-200' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`}
          >
            <div className="flex items-center gap-2"><FileText className="w-4 h-4" /> Site Content</div>
          </button>
        </div>

        {/* Tab Content: Events & Winners */}
        {activeTab === 'events' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Events Management */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-500" /> Manage Events
              </h2>
              
              <form onSubmit={handleAddEvent} className="flex gap-4 mb-8">
                <input
                  type="text"
                  placeholder="Event Name (e.g., Women's Day 2025)"
                  value={newEventName}
                  onChange={(e) => setNewEventName(e.target.value)}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                />
                <input
                  type="number"
                  placeholder="Year"
                  value={newEventYear}
                  onChange={(e) => setNewEventYear(parseInt(e.target.value))}
                  className="w-24 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                />
                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </form>

              <div className="space-y-4">
                {events.map((event) => (
                  <div key={event.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    {editingEventId === event.id ? (
                      <div className="flex flex-1 gap-4 mr-4">
                        <input
                          type="text"
                          value={editEventName}
                          onChange={(e) => setEditEventName(e.target.value)}
                          className="flex-1 px-3 py-1 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                        <input
                          type="number"
                          value={editEventYear}
                          onChange={(e) => setEditEventYear(parseInt(e.target.value))}
                          className="w-20 px-3 py-1 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                      </div>
                    ) : (
                      <div>
                        <h3 className="font-semibold text-slate-900">{event.name}</h3>
                        <p className="text-sm text-slate-500">{event.year}</p>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {editingEventId === event.id ? (
                        <>
                          <button onClick={() => handleUpdateEvent(event.id)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Save">
                            <Save className="w-4 h-4" />
                          </button>
                          <button onClick={() => setEditingEventId(null)} className="p-2 text-slate-400 hover:bg-slate-200 rounded-lg transition-colors" title="Cancel">
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              setEditingEventId(event.id);
                              setEditEventName(event.name);
                              setEditEventYear(event.year);
                            }}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteEvent(event.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Winners Management */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" /> Manage Winners
              </h2>

              <form onSubmit={handleAddWinner} className="space-y-4 mb-8 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Select Event</label>
                  <select
                    value={newWinnerEventId}
                    onChange={(e) => setNewWinnerEventId(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    required
                  >
                    <option value="" disabled>Select an event</option>
                    {events.map((e) => (
                      <option key={e.id} value={e.id}>{e.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Game/Competition</label>
                    <select
                      value={newWinnerGame}
                      onChange={(e) => setNewWinnerGame(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                      required
                    >
                      <option value="" disabled>Select a game</option>
                      <option value="Chess">Chess</option>
                      <option value="Poem Competition">Poem Competition</option>
                      <option value="Poster Competition">Poster Competition</option>
                      <option value="Rangoli">Rangoli</option>
                      <option value="Fun Games">Fun Games</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Position</label>
                    <input
                      type="text"
                      placeholder="e.g., 1st, 2nd, Winner"
                      value={newWinnerPosition}
                      onChange={(e) => setNewWinnerPosition(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Winner Name(s)</label>
                  <input
                    type="text"
                    placeholder="e.g., Jane Doe or Team A"
                    value={newWinnerName}
                    onChange={(e) => setNewWinnerName(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    required
                  />
                </div>

                <button type="submit" className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 font-medium">
                  <Plus className="w-4 h-4" /> Add Winner
                </button>
              </form>

              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {events.map((event) => {
                  const eventWinners = winners.filter((w) => w.event_id === event.id);
                  if (eventWinners.length === 0) return null;
                  
                  return (
                    <div key={event.id} className="mb-6">
                      <h3 className="font-semibold text-slate-900 mb-3 border-b pb-2">{event.name}</h3>
                      <div className="space-y-2">
                        {eventWinners.map((winner) => (
                          <div key={winner.id} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm hover:border-indigo-200 transition-colors">
                            <div>
                              <p className="font-medium text-slate-900">{winner.winner_name} <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full ml-2">{winner.position}</span></p>
                              <p className="text-sm text-slate-500">{winner.game_name}</p>
                            </div>
                            <button onClick={() => handleDeleteWinner(winner.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab Content: Gallery */}
        {activeTab === 'gallery' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-emerald-500" /> Manage Gallery Images
            </h2>
            
            <form onSubmit={handleAddGalleryImage} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Upload Image (Auto-compressed)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Image Title</label>
                <input
                  type="text"
                  placeholder="e.g., Award Ceremony"
                  value={newImageTitle}
                  onChange={(e) => setNewImageTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>
              <div className="md:col-span-3">
                <button type="submit" className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2 font-medium">
                  <Plus className="w-4 h-4" /> Add Image to Gallery
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {gallery.map((img) => (
                <div key={img.id} className="relative group rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                  <div className="aspect-[4/3] relative bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt={img.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="p-3 bg-white flex justify-between items-center">
                    <p className="text-sm font-medium text-slate-800 truncate" title={img.title}>{img.title}</p>
                    <button onClick={() => handleDeleteGalleryImage(img.id)} className="text-red-500 hover:text-red-700 p-1 bg-red-50 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content: Site Content */}
        {activeTab === 'content' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" /> Manage Site Content
            </h2>
            
            <div className="space-y-6">
              {Object.keys(content).map((key) => (
                <div key={key} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider">{key.replace('_', ' ')}</label>
                    <button 
                      onClick={() => handleSaveContent(key)}
                      className="flex items-center gap-1 text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition-colors"
                    >
                      <Save className="w-3 h-3" /> Save
                    </button>
                  </div>
                  {key.includes('text') || key.includes('subtitle') ? (
                    <textarea
                      value={editContent[key] || ''}
                      onChange={(e) => setEditContent({ ...editContent, [key]: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px]"
                    />
                  ) : (
                    <input
                      type="text"
                      value={editContent[key] || ''}
                      onChange={(e) => setEditContent({ ...editContent, [key]: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
