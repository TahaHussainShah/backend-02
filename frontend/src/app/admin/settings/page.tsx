'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Loader, Upload, MessageCircle, Video, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { settingsApi, uploadApi } from '@/lib/api';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingFeatured, setUploadingFeatured] = useState(false);

  const [form, setForm] = useState({
    whatsappNumber: '',
    brandName: '',
    tagline: '',
    instagramUrl: '',
    facebookUrl: '',
  });

  useEffect(() => {
    settingsApi.get()
      .then((res) => {
        const s = res.data.data;
        setSettings(s);
        setForm({
          whatsappNumber: s.whatsappNumber || '',
          brandName: s.brandName || '',
          tagline: s.tagline || '',
          instagramUrl: s.instagramUrl || '',
          facebookUrl: s.facebookUrl || '',
        });
      })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsApi.update(form);
      toast.success('Settings saved! ✅');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleVideoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'heroVideo' | 'featuredVideo',
    setUploading: (v: boolean) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('video', file);
      const res = await uploadApi.video(fd);
      const videoData = { url: res.data.data.url, publicId: res.data.data.publicId };
      await settingsApi.update({ [field]: videoData });
      setSettings((s: any) => ({ ...s, [field]: videoData }));
      toast.success(`${field === 'heroVideo' ? 'Hero' : 'Featured'} video uploaded!`);
    } catch {
      toast.error('Video upload failed');
    } finally {
      setUploading(false);
    }
  };

  if (loading) return (
    <div className="space-y-4">
      {[1,2,3].map(i => <div key={i} className="skeleton h-40 rounded-2xl" />)}
    </div>
  );

  return (
    <div className="max-w-2xl space-y-6">
      {/* WhatsApp */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-card p-6"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
            <MessageCircle size={20} className="text-green-600" />
          </div>
          <h3 className="font-body font-bold text-gray-900">WhatsApp Settings</h3>
        </div>
        <div>
          <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">
            WhatsApp Number
          </label>
          <input
            className="input-field"
            placeholder="+923001234567"
            value={form.whatsappNumber}
            onChange={(e) => setForm((f) => ({ ...f, whatsappNumber: e.target.value }))}
          />
          <p className="font-body text-xs text-gray-400 mt-1.5">
            Include country code (e.g. +92 for Pakistan). Orders will be sent to this number.
          </p>
        </div>
      </motion.div>

      {/* Branding */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-white rounded-2xl shadow-card p-6"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center">
            <Globe size={20} className="text-brand-600" />
          </div>
          <h3 className="font-body font-bold text-gray-900">Brand Settings</h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Brand Name</label>
            <input
              className="input-field"
              value={form.brandName}
              onChange={(e) => setForm((f) => ({ ...f, brandName: e.target.value }))}
            />
          </div>
          <div>
            <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Tagline</label>
            <input
              className="input-field"
              placeholder="Dress Your Little Stars in Magic ✨"
              value={form.tagline}
              onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Instagram URL</label>
              <input
                className="input-field"
                placeholder="https://instagram.com/..."
                value={form.instagramUrl}
                onChange={(e) => setForm((f) => ({ ...f, instagramUrl: e.target.value }))}
              />
            </div>
            <div>
              <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Facebook URL</label>
              <input
                className="input-field"
                placeholder="https://facebook.com/..."
                value={form.facebookUrl}
                onChange={(e) => setForm((f) => ({ ...f, facebookUrl: e.target.value }))}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Video management */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl shadow-card p-6"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-plum-100 rounded-xl flex items-center justify-center">
            <Video size={20} className="text-plum-600" />
          </div>
          <h3 className="font-body font-bold text-gray-900">Video Management</h3>
        </div>

        <div className="space-y-5">
          {/* Hero video */}
          <div>
            <label className="block font-body text-sm font-semibold text-gray-800 mb-2">
              Homepage Hero Video
            </label>
            {settings?.heroVideo?.url && (
              <div className="mb-3">
                <video
                  src={settings.heroVideo.url}
                  className="w-full h-32 object-cover rounded-xl bg-gray-100"
                  controls
                  muted
                />
                <p className="font-body text-xs text-green-600 mt-1">✅ Hero video active</p>
              </div>
            )}
            <label className="flex items-center gap-2 cursor-pointer w-fit">
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                disabled={uploadingHero}
                onChange={(e) => handleVideoUpload(e, 'heroVideo', setUploadingHero)}
              />
              <div className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm font-body text-gray-500 hover:border-brand-400 hover:text-brand-500 transition-all">
                {uploadingHero ? <Loader size={16} className="animate-spin" /> : <Upload size={16} />}
                {uploadingHero ? 'Uploading...' : settings?.heroVideo?.url ? 'Replace Hero Video' : 'Upload Hero Video'}
              </div>
            </label>
            <p className="font-body text-xs text-gray-400 mt-1">MP4, WebM recommended. Max 50MB. Displays fullscreen on homepage.</p>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <label className="block font-body text-sm font-semibold text-gray-800 mb-2">
              Featured Banner Video
            </label>
            {settings?.featuredVideo?.url && (
              <div className="mb-3">
                <video
                  src={settings.featuredVideo.url}
                  className="w-full h-32 object-cover rounded-xl bg-gray-100"
                  controls
                  muted
                />
                <p className="font-body text-xs text-green-600 mt-1">✅ Featured video active</p>
              </div>
            )}
            <label className="flex items-center gap-2 cursor-pointer w-fit">
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                disabled={uploadingFeatured}
                onChange={(e) => handleVideoUpload(e, 'featuredVideo', setUploadingFeatured)}
              />
              <div className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm font-body text-gray-500 hover:border-brand-400 hover:text-brand-500 transition-all">
                {uploadingFeatured ? <Loader size={16} className="animate-spin" /> : <Upload size={16} />}
                {uploadingFeatured ? 'Uploading...' : settings?.featuredVideo?.url ? 'Replace Featured Video' : 'Upload Featured Video'}
              </div>
            </label>
          </div>
        </div>
      </motion.div>

      {/* Save button */}
      <motion.button
        onClick={handleSave}
        disabled={saving}
        whileTap={{ scale: 0.97 }}
        className="btn-primary py-4 px-10 text-base"
      >
        {saving ? <><Loader size={18} className="animate-spin" /> Saving...</> : <><Save size={18} /> Save Settings</>}
      </motion.button>
    </div>
  );
}
