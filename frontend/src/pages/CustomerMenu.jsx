import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { fetchMenu, logView } from '../services/api';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', name: 'മലയാളം (Malayalam)' }
];

export default function CustomerMenu() {
  const { restaurantId } = useParams();
  const [menu, setMenu] = useState([]);
  const [lang, setLang] = useState('en');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMenu = async () => {
      try {
        const { data } = await fetchMenu(restaurantId);
        setMenu(data);
        setLoading(false);
        await logView({ restaurantId, lang });
      } catch (err) {
        console.error("Error loading menu", err);
        setLoading(false);
      }
    };
    loadMenu();
  }, [restaurantId]);

  const handleLangChange = async (e) => {
    const selectedLang = e.target.value;
    setLang(selectedLang);
    await logView({ restaurantId, lang: selectedLang });
  };

  const filteredMenu = menu.filter(item => {
    const matchesSearch = item.name[lang]?.toLowerCase().includes(search.toLowerCase()) || item.name['en']?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || item.category === category;
    return matchesSearch && matchesCategory && item.availability;
  });

  if (loading) return <div className="text-center p-10 font-bold text-xl">Translating Menu...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <header className="bg-white shadow-sm sticky top-0 z-10 px-4 py-3 flex justify-between items-center max-w-4xl mx-auto w-full">
        <h1 className="text-xl font-bold text-orange-600">Digital Menu</h1>
        <select value={lang} onChange={handleLangChange} className="border border-gray-300 rounded px-3 py-1.5 font-medium bg-white text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500">
          {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
        </select>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-6">
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <input type="text" placeholder="Search dish..." value={search} onChange={e => setSearch(e.target.value)} className="flex-1 border p-2 rounded-lg shadow-sm focus:outline-orange-500" />
          <div className="flex gap-2 overflow-x-auto whitespace-nowrap pb-2">
            {['All', 'Starters', 'Main Course', 'Desserts', 'Beverages'].map(cat => (
              <button key={cat} onClick={() => setCategory(cat)} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition \${category === cat ? 'bg-orange-500 text-white' : 'bg-white border text-gray-600'}`}>{cat}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {filteredMenu.map(item => (
            <div key={item._id} className="bg-white rounded-xl shadow-md overflow-hidden flex border border-gray-100 transform transition hover:scale-[1.01]">
              <img src={item.image ? `http://localhost:5000\${item.image}` : 'https://placehold.co/150'} alt="food" className="w-32 h-32 object-cover flex-shrink-0" />
              <div className="p-4 flex flex-col justify-between flex-1">
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">{item.name[lang] || item.name['en']}</h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.description[lang] || item.description['en']}</p>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-orange-600 font-extrabold text-base">₹{item.price}</span>
                  <span className="text-xs px-2 py-0.5 bg-green-50 text-green-600 rounded border border-green-200 uppercase tracking-wide font-semibold">{item.category}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}