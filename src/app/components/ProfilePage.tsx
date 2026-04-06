import React, { useState, useEffect } from 'react';
import type { PageType } from '../App';

interface ProfilePageProps {
  onNavigate: (page: PageType, data?: any) => void;
}

const STORAGE_KEY = 'skylux_profile_v1';

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    firstName: 'Eminta',
    lastName: 'Christo',
    email: 'you@example.com',
    phone: '+1 (555) 123-4567',
    address: '123 SkyLux Ave, Aviation City',
    gender: 'prefer_not_say',
  });
  const [avatar, setAvatar] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setProfile(JSON.parse(raw));
    } catch (e) {
      // ignore
    }
    try {
      const av = localStorage.getItem(`${STORAGE_KEY}_avatar`);
      if (av) setAvatar(av);
    } catch (e) {}
  }, []);

  const startEdit = () => setEditing(true);
  const cancelEdit = () => {
    setEditing(false);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setProfile(JSON.parse(raw));
    } catch (e) {}
    try {
      const av = localStorage.getItem(`${STORAGE_KEY}_avatar`);
      if (av) setAvatar(av);
    } catch (e) {}
  };

  const save = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    if (avatar) localStorage.setItem(`${STORAGE_KEY}_avatar`, avatar);
    setEditing(false);
  };

  return (
    <div className="min-h-screen bg-soft-grey">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <button onClick={() => onNavigate('flight-search')} className="text-gray-700 hover:text-primary transition-colors">Back</button>
              <h2 className="text-lg font-semibold ml-3">Profile</h2>
            </div>
            <div />
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 glass">
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            <div className="flex flex-col items-center md:items-start md:col-span-1">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-sky-100 to-white overflow-hidden flex items-center justify-center shadow-inner border border-gray-100">
                {avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-gray-400">No image</div>
                )}
              </div>
              <div className="mt-3 w-40 text-center">
                <label className="block text-sm text-gray-600 mb-2">Avatar</label>
                <label className={`inline-flex items-center justify-center w-full px-3 py-2 rounded-md border ${editing ? 'bg-white hover:bg-sky-50 cursor-pointer' : 'bg-gray-50 cursor-not-allowed'} text-sm text-gray-700`}>
                  <span>{editing ? 'Choose image' : 'Disabled'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        const result = reader.result as string;
                        setAvatar(result);
                      };
                      reader.readAsDataURL(f);
                    }}
                    disabled={!editing}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="md:col-span-2 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First name</label>
                  <input
                    value={profile.firstName}
                    onChange={(e) => setProfile(prev => ({ ...prev, firstName: e.target.value }))}
                    disabled={!editing}
                    className={`w-full px-4 py-3 rounded-lg border ${editing ? 'border-gray-300 focus:ring-2 focus:ring-sky-100' : 'bg-gray-50 border-transparent'} transition-colors`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last name</label>
                  <input
                    value={profile.lastName}
                    onChange={(e) => setProfile(prev => ({ ...prev, lastName: e.target.value }))}
                    disabled={!editing}
                    className={`w-full px-4 py-3 rounded-lg border ${editing ? 'border-gray-300 focus:ring-2 focus:ring-sky-100' : 'bg-gray-50 border-transparent'} transition-colors`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    value={profile.email}
                    onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                    disabled={!editing}
                    className={`w-full px-4 py-3 rounded-lg border ${editing ? 'border-gray-300 focus:ring-2 focus:ring-sky-100' : 'bg-gray-50 border-transparent'} transition-colors`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    value={profile.phone}
                    onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                    disabled={!editing}
                    className={`w-full px-4 py-3 rounded-lg border ${editing ? 'border-gray-300 focus:ring-2 focus:ring-sky-100' : 'bg-gray-50 border-transparent'} transition-colors`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea
                  value={(profile as any).address}
                  onChange={(e) => setProfile(prev => ({ ...prev, address: e.target.value }))}
                  disabled={!editing}
                  rows={3}
                  className={`w-full px-4 py-3 rounded-lg border ${editing ? 'border-gray-300 focus:ring-2 focus:ring-sky-100' : 'bg-gray-50 border-transparent'} transition-colors`}
                />
              </div>

              <div className="w-48">
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select
                  value={(profile as any).gender}
                  onChange={(e) => setProfile(prev => ({ ...prev, gender: e.target.value }))}
                  disabled={!editing}
                  className={`w-full px-4 py-3 rounded-lg border ${editing ? 'border-gray-300 focus:ring-2 focus:ring-sky-100' : 'bg-gray-50 border-transparent'} transition-colors`}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer_not_say">Prefer not to say</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 mt-2">
                {!editing && (
                  <button onClick={startEdit} title="Edit profile" className="text-sm px-3 py-2 border rounded hover:bg-gray-50">✎ Edit</button>
                )}
                {editing && (
                  <>
                    <button onClick={save} className="text-sm px-3 py-2 bg-blue-600 text-white rounded">Save</button>
                    <button onClick={cancelEdit} className="text-sm px-3 py-2 border rounded">Cancel</button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
