import React, { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { User, Lock, CheckCircle2, AlertCircle, Save } from 'lucide-react';

export const AdminProfilePage = () => {
  const { admin, refreshProfile } = useAuth();

  const [name, setName] = useState(admin?.name || '');
  const [email, setEmail] = useState(admin?.email || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    try {
      const res = await api.put('/auth/profile', { name, email });
      if (res.data?.success) {
        setProfileMsg('Profile updated successfully.');
        refreshProfile();
      }
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Failed to update profile.');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');

    if (newPassword.length < 8) {
      setPwErr('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr('New password and confirmation do not match.');
      return;
    }

    try {
      const res = await api.put('/auth/change-password', { currentPassword, newPassword });
      if (res.data?.success) {
        setPwMsg('Password changed successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setPwErr(err.response?.data?.message || 'Failed to change password.');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-black text-white">Admin Profile & Security</h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage your administrator account details and update your password.
        </p>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleProfileUpdate} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <User className="w-4 h-4 text-amber-400" />
          <span>Account Information</span>
        </div>

        {profileMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{profileMsg}</span>
          </div>
        )}
        {profileErr && (
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{profileErr}</span>
          </div>
        )}

        <div>
          <label className="block text-slate-300 font-semibold mb-1">Admin Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
          />
        </div>

        <div>
          <label className="block text-slate-300 font-semibold mb-1">Admin Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
          />
        </div>

        <button
          type="submit"
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>Update Profile</span>
        </button>
      </form>

      {/* Change Password Form */}
      <form onSubmit={handlePasswordChange} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Lock className="w-4 h-4 text-amber-400" />
          <span>Change Password</span>
        </div>

        {pwMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{pwMsg}</span>
          </div>
        )}
        {pwErr && (
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{pwErr}</span>
          </div>
        )}

        <div>
          <label className="block text-slate-300 font-semibold mb-1">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
          />
        </div>

        <div>
          <label className="block text-slate-300 font-semibold mb-1">New Password (min 8 chars)</label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
          />
        </div>

        <div>
          <label className="block text-slate-300 font-semibold mb-1">Confirm New Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
          />
        </div>

        <button
          type="submit"
          className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-400 font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2"
        >
          <Lock className="w-4 h-4" />
          <span>Update Password</span>
        </button>
      </form>
    </div>
  );
};
