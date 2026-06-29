import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const ProfileEditor: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [age, setAge] = useState(user?.profile?.age?.toString() || '');
  const [height, setHeight] = useState(user?.profile?.height?.toString() || '');
  const [weight, setWeight] = useState(user?.profile?.weight?.toString() || '');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>(user?.profile?.gender || 'other');

  const handleSave = () => {
    updateProfile({
      age: age ? parseInt(age) : undefined,
      height: height ? parseInt(height) : undefined,
      weight: weight ? parseInt(weight) : undefined,
      gender,
    });
    setIsEditing(false);
  };

  const providerIcon = user?.provider === 'google' ? '🔵' : user?.provider === 'apple' ? '🍎' : '📧';
  const providerName = user?.provider === 'google' ? 'Google' : user?.provider === 'apple' ? 'Apple' : 'Email';

  if (isEditing) {
    return (
      <div className="dark-card rounded-2xl p-5">
        <h3 className="text-lg font-bold text-white mb-4">Edit Profile</h3>
        
        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 mb-2 block">Gender</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'male' as const, label: 'Male', icon: '👨' },
                { value: 'female' as const, label: 'Female', icon: '👩' },
                { value: 'other' as const, label: 'Other', icon: '👤' },
              ].map((g) => (
                <button
                  key={g.value}
                  onClick={() => setGender(g.value)}
                  className={`p-3 rounded-xl text-center transition-all ${
                    gender === g.value
                      ? 'bg-cyan-500/20 border-2 border-cyan-500 text-white'
                      : 'bg-[#111d35] border border-[#1e3a5f] text-slate-400'
                  }`}
                >
                  <span className="text-xl block mb-1">{g.icon}</span>
                  <span className="text-xs">{g.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="25"
                min={10}
                max={120}
                className="w-full bg-[#111d35] border border-[#1e3a5f] rounded-xl px-3 py-3 text-white text-sm text-center focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Height (cm)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="170"
                min={100}
                max={250}
                className="w-full bg-[#111d35] border border-[#1e3a5f] rounded-xl px-3 py-3 text-white text-sm text-center focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="70"
                min={30}
                max={300}
                className="w-full bg-[#111d35] border border-[#1e3a5f] rounded-xl px-3 py-3 text-white text-sm text-center focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setIsEditing(false)}
              className="flex-1 bg-[#111d35] border border-[#1e3a5f] text-slate-300 py-3 rounded-xl font-semibold text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-600 text-white py-3 rounded-xl font-semibold text-sm"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="dark-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Profile</h3>
          <button
            onClick={() => setIsEditing(true)}
            className="text-cyan-400 text-sm font-medium hover:text-cyan-300"
          >
            Edit
          </button>
        </div>

        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-2xl text-white font-bold shadow-lg shadow-cyan-500/25">
            {user?.avatar}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs">{providerIcon}</span>
              <span className="text-xs text-slate-500">Signed in with {providerName}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#111d35] rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Gender</p>
            <p className="text-sm font-semibold text-white capitalize">
              {user?.profile?.gender === 'male' ? '👨 Male' : 
               user?.profile?.gender === 'female' ? '👩 Female' : 
               user?.profile?.gender === 'other' ? '👤 Other' : 'Not set'}
            </p>
          </div>
          <div className="bg-[#111d35] rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Age</p>
            <p className="text-sm font-semibold text-white">
              {user?.profile?.age ? `${user.profile.age} years` : 'Not set'}
            </p>
          </div>
          <div className="bg-[#111d35] rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Height</p>
            <p className="text-sm font-semibold text-white">
              {user?.profile?.height ? `${user.profile.height} cm` : 'Not set'}
            </p>
          </div>
          <div className="bg-[#111d35] rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Weight</p>
            <p className="text-sm font-semibold text-white">
              {user?.profile?.weight ? `${user.profile.weight} kg` : 'Not set'}
            </p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#1e3a5f] flex items-center justify-between">
          <p className="text-xs text-slate-500">Member since {user?.joinDate}</p>
          <p className="text-xs text-slate-500">
            {user?.profile?.gender === 'female' ? '🌸 Cycle tracking available' : ''}
          </p>
        </div>
      </div>

      <button
        onClick={logout}
        className="w-full bg-red-500/10 border border-red-500/30 text-red-400 py-3.5 rounded-xl font-semibold text-sm hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2"
      >
        <span>🚪</span>
        <span>Sign Out</span>
      </button>
    </div>
  );
};
