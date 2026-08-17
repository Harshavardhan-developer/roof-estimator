import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfigEditor from '../components/owner/ConfigEditor.jsx';
import LeadsTable from '../components/owner/LeadsTable.jsx';
import { getAdminConfig, updateAdminConfig, getAdminLeads, logoutOwner } from '../services/api.js';

export default function AdminDashboard() {
  const [tab, setTab] = useState('leads');
  const [config, setConfig] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const navigate = useNavigate();

  async function loadAll() {
    try {
      const [cfg, leadList] = await Promise.all([getAdminConfig(), getAdminLeads()]);
      setConfig(cfg);
      setLeads(leadList);
    } catch (err) {
      if (err.status === 401) {
        navigate('/admin/login');
        return;
      }
      setLoadError(err.message);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSaveConfig(draft) {
    setSaving(true);
    setSavedMessage('');
    try {
      const updated = await updateAdminConfig(draft);
      setConfig(updated);
      setSavedMessage(`Saved — now live as config v${updated.config_version}.`);
    } catch (err) {
      setSavedMessage(`Could not save: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logoutOwner();
    navigate('/admin/login');
  }

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-brick font-semibold">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 md:px-10">
      <header className="flex items-center justify-between mb-8">
        <div>
          <p className="uppercase tracking-widest text-xs text-brick font-semibold">Owner panel</p>
          <h1 className="text-2xl font-display text-ink mt-1">
            {config?.business?.name || 'Northline Roofing'}
          </h1>
        </div>
        <button onClick={handleLogout} className="text-sm text-slate/70 hover:text-ink">
          Sign out
        </button>
      </header>

      <nav className="flex gap-2 mb-8">
        <TabButton active={tab === 'leads'} onClick={() => setTab('leads')}>
          Leads
        </TabButton>
        <TabButton active={tab === 'config'} onClick={() => setTab('config')}>
          Prices & questions
        </TabButton>
      </nav>

      {tab === 'leads' && <LeadsTable leads={leads} />}
      {tab === 'config' && config && (
        <ConfigEditor config={config} onSave={handleSaveConfig} saving={saving} savedMessage={savedMessage} />
      )}
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 rounded-lg font-semibold transition ${
        active ? 'bg-ink text-white' : 'bg-white/70 text-slate/70 border border-sandline'
      }`}
    >
      {children}
    </button>
  );
}
