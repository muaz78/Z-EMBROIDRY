import React, { useState, useEffect } from 'react';
import { Layout, Image as ImageIcon, Upload, Save, CheckCircle2, Copy, Trash2, Search } from 'lucide-react';
import { StoreSettings } from '../../types';
import { apiRequest } from '../../services/apiClient';

export const AdminCMS: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'HOMEPAGE' | 'MEDIA'>('HOMEPAGE');
  const [settings, setSettings] = useState<Partial<StoreSettings>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Media state
  const [mediaItems, setMediaItems] = useState<{ url: string; category: string; name: string }[]>([]);
  const [uploadCategory, setUploadCategory] = useState('Homepage');
  const [uploading, setUploading] = useState(false);
  const [mediaSearch, setMediaSearch] = useState('');

  const fetchSettings = () => {
    setLoading(true);
    apiRequest<StoreSettings>('/api/settings')
      .then(s => {
        setSettings(s || {});
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const fetchMedia = () => {
    apiRequest<{ url: string; category: string; name: string }[]>('/api/media')
      .then(res => setMediaItems(Array.isArray(res) ? res : []))
      .catch(() => {});
  };

  useEffect(() => {
    fetchSettings();
    fetchMedia();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/settings', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const fileData = reader.result as string;
      try {
        await apiRequest('/api/upload', {
          method: 'POST',
          body: JSON.stringify({
            filename: file.name,
            fileData,
            bucket: 'product-images',
            isPrivate: false,
          })
        });
        fetchMedia();
      } catch (err: any) {
        alert(err.message || 'Upload failed');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const filteredMedia = mediaItems.filter(m =>
    m.name.toLowerCase().includes(mediaSearch.toLowerCase()) ||
    m.category.toLowerCase().includes(mediaSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-lg border border-[#E8D8CE]">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] flex items-center gap-2">
          <Layout className="w-4 h-4 text-[#8C6D58]" /> Store Content & Media CMS
        </h2>

        <div className="flex gap-2 text-xs font-bold">
          <button
            onClick={() => setActiveTab('HOMEPAGE')}
            className={`px-3 py-1.5 rounded transition-colors ${activeTab === 'HOMEPAGE' ? 'bg-[#2C221E] text-white' : 'bg-[#FAF8F5] text-[#8C6D58]'}`}
          >
            Homepage Sections
          </button>
          <button
            onClick={() => setActiveTab('MEDIA')}
            className={`px-3 py-1.5 rounded transition-colors ${activeTab === 'MEDIA' ? 'bg-[#2C221E] text-white' : 'bg-[#FAF8F5] text-[#8C6D58]'}`}
          >
            Media Library
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Homepage content updated successfully!
        </div>
      )}

      {activeTab === 'HOMEPAGE' && (
        <form onSubmit={handleSaveSettings} className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-6 shadow-sm text-xs">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] border-b border-[#E8D8CE] pb-3">
            Hero Banner & Announcement Controls
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="block font-bold text-[#8C6D58]">Hero Title</label>
              <input
                type="text"
                value={settings.heroHeading || ''}
                onChange={e => setSettings({ ...settings, heroHeading: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#8C6D58]">Hero Subtitle</label>
              <input
                type="text"
                value={settings.heroSubtitle || ''}
                onChange={e => setSettings({ ...settings, heroSubtitle: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="block font-bold text-[#8C6D58]">Hero Banner Image URL</label>
              <input
                type="text"
                value={settings.heroBannerImage || ''}
                onChange={e => setSettings({ ...settings, heroBannerImage: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#8C6D58]">Primary CTA Text</label>
              <input
                type="text"
                value={settings.primaryCtaText || 'Explore Collections'}
                onChange={e => setSettings({ ...settings, primaryCtaText: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#8C6D58]">Secondary CTA Text</label>
              <input
                type="text"
                value={settings.secondaryCtaText || 'Bespoke Custom Orders'}
                onChange={e => setSettings({ ...settings, secondaryCtaText: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="block font-bold text-[#8C6D58]">Announcement Bar Text</label>
              <input
                type="text"
                value={settings.announcementBarText || ''}
                onChange={e => setSettings({ ...settings, announcementBarText: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-[#E8D8CE]">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#2C221E] text-white rounded font-bold uppercase tracking-wider hover:bg-[#D4AF37] hover:text-black transition-colors flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Publish Content Changes'}
            </button>
          </div>
        </form>
      )}

      {activeTab === 'MEDIA' && (
        <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-6 shadow-sm text-xs">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#E8D8CE] pb-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#2C221E]">Media Asset Library</h3>
              <p className="text-[#8C6D58]">Upload product imagery, gallery showcases, and banner assets.</p>
            </div>

            <label className="px-4 py-2 bg-[#2C221E] text-white rounded font-bold cursor-pointer hover:bg-[#D4AF37] hover:text-black transition-colors flex items-center gap-2">
              <Upload className="w-4 h-4" /> {uploading ? 'Uploading...' : 'Upload Media Asset'}
              <input type="file" onChange={handleFileUpload} disabled={uploading} className="hidden" accept="image/*" />
            </label>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#8C6D58] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search media files..."
              value={mediaSearch}
              onChange={e => setMediaSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
            />
          </div>

          {filteredMedia.length === 0 ? (
            <div className="py-12 text-center text-[#8C6D58] bg-[#FAF8F5] rounded border border-[#E8D8CE]">
              No media assets available. Upload an image to populate the library.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredMedia.map((m, i) => (
                <div key={i} className="bg-[#FAF8F5] p-2 rounded border border-[#E8D8CE] space-y-2 group relative">
                  <img src={m.url} alt="" className="w-full h-32 object-cover rounded" />
                  <p className="font-semibold text-[#2C221E] truncate">{m.name}</p>
                  <button
                    onClick={() => { navigator.clipboard.writeText(m.url); alert('Image URL copied!'); }}
                    className="w-full py-1 bg-white border border-[#D8C3B5] text-[#2C221E] rounded text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-[#2C221E] hover:text-white transition-colors"
                  >
                    <Copy className="w-3 h-3" /> Copy URL
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
