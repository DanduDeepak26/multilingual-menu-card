import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { fetchAnalytics, fetchMenu, addMenuItem, deleteMenuItem } from '../services/api';
import QRCode from 'qrcode';

export default function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [stats, setStats] = useState({ totalViews: 0, totalItems: 0, mostViewedItem: 'N/A', languageSelected: {} });
  const [menu, setMenu] = useState([]);
  const [qrSrc, setQrSrc] = useState('');
  
  const [form, setForm] = useState({ enName: '', hiName: '', enDesc: '', hiDesc: '', category: 'Main Course', price: '', availability: true });
  const [file, setFile] = useState(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const statsRes = await fetchAnalytics(user.id);
        setStats(statsRes.data);
        const menuRes = await fetchMenu(user.id);
        setMenu(menuRes.data);

        const customerMenuUrl = `\${window.location.origin}/menu/\${user.id}`;
        const qrDataUrl = await QRCode.toDataURL(customerMenuUrl, { width: 250, margin: 2 });
        setQrSrc(qrDataUrl);
      } catch (err) {
        console.error("Dashboard Sync Failed", err);
      }
    };
    loadDashboardData();
  }, [user.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('name', JSON.stringify({ en: form.enName, hi: form.hiName }));
    data.append('description', JSON.stringify({ en: form.enDesc, hi: form.hiDesc }));
    data.append('category', form.category);
    data.append('price', form.price);
    data.append('availability', form.availability);
    if (file) data.append('image', file);

    try {
      const { data: newItem } = await addMenuItem(data);
      setMenu([...menu, newItem]);
      alert('Dish uploaded globally!');
    } catch (err) {
      alert('Failed to save menu entry');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this entry?')) return;
    await deleteMenuItem(id);
    setMenu(menu.filter(i => i._id !== id));
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <aside className="w-64 bg-gray-900 text-white p-6 flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-black text-orange-400 tracking-wider mb-8">{user.restaurantName}</h2>
          <nav className="space-y-4">
            <a href="#" className="block py-2 px-3 bg-gray-800 rounded font-medium">Dashboard Hub</a>
          </nav>
        </div>
        <button onClick={logout} className="w-full bg-red-600 py-2 rounded font-semibold text-sm hover:bg-red-700 transition">Log Out</button>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-3xl font-extrabold text-gray-800 mb-6">Management Panel</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <p className="text-gray-400 text-sm uppercase tracking-wider font-bold">Total Page Hits</p>
            <p className="text-3xl font-black text-gray-800 mt-1">{stats.totalViews}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <p className="text-gray-400 text-sm uppercase tracking-wider font-bold">Menu Inventory Count</p>
            <p className="text-3xl font-black text-gray-800 mt-1">{stats.totalItems} Items</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <p className="text-gray-400 text-sm uppercase tracking-wider font-bold">Highest Demand Dish</p>
            <p className="text-2xl font-black text-orange-600 mt-1 truncate">{stats.mostViewedItem}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="text-lg font-bold text-gray-700 border-b pb-3 mb-4">Add Menu Item</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="English Name" required onChange={e => setForm({...form, enName: e.target.value})} className="border p-2 rounded" />
                <input type="text" placeholder="Hindi Name (optional)" onChange={e => setForm({...form, hiName: e.target.value})} className="border p-2 rounded" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <textarea placeholder="English Description" required onChange={e => setForm({...form, enDesc: e.target.value})} className="border p-2 rounded" />
                <textarea placeholder="Hindi Description (optional)" onChange={e => setForm({...form, hiDesc: e.target.value})} className="border p-2 rounded" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <select onChange={e => setForm({...form, category: e.target.value})} className="border p-2 rounded bg-white">
                  <option>Starters</option>
                  <option>Main Course</option>
                  <option>Desserts</option>
                  <option>Beverages</option>
                </select>
                <input type="number" placeholder="Price (INR)" required onChange={e => setForm({...form, price: e.target.value})} className="border p-2 rounded" />
                <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} className="text-sm pt-1" />
              </div>
              <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-6 rounded transition">Save Dish</button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border text-center flex flex-col items-center justify-center">
            <h3 className="text-lg font-bold text-gray-700 mb-4">Menu QR Gateway</h3>
            {qrSrc && (
              <>
                <img src={qrSrc} alt="Table Quick QR Scan" className="border p-2 rounded-lg" />
                <a href={qrSrc} download="menu-qr.png" className="mt-4 bg-gray-800 text-white px-4 py-2 rounded text-sm font-semibold tracking-wide hover:bg-gray-700">Download PNG Profile</a>
              </>
            )}
          </div>
        </div>

        <div className="mt-8 bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-700 mb-4">Live Inventory List ({menu.length})</h3>
          <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
            {menu.map(item => (
              <div key={item._id} className="py-3 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <img src={item.image ? `http://localhost:5000\${item.image}` : 'https://placehold.co/50'} className="w-12 h-12 rounded object-cover" />
                  <div>
                    <h4 className="font-bold text-gray-800">{item.name.en}</h4>
                    <p className="text-xs text-gray-400 capitalize">{item.category} • ₹{item.price}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(item._id)} className="text-red-500 hover:text-red-700 text-sm font-bold px-3 py-1">Remove</button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}