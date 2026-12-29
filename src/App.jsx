import React, { useState, useEffect, useMemo } from 'react';
import {
  Recycle,
  Menu,
  X,
  MessageSquareWarning,
  CheckCircle2,
  Trash2,
  Truck,
  ClipboardList,
  BarChart3,
  ShieldCheck,
  MapPin,
  Route,
  Plus,
  LogOut,
  AlertTriangle,
  Scale,
  Search,
  Cpu,
  Download,
  RotateCcw,
  Pause,
  Play,
  KeyRound,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

const STORAGE_KEY = 'swachhtrack_react_v1';
const DEFAULT_ADMIN_AUTH = { username: 'Sagar', password: 'Sagar@123' };

const getDefaultState = () => ({
  adminAuth: { ...DEFAULT_ADMIN_AUTH },
  config: {
    townName: 'Hubballi',
    protocol: 'Wi-Fi / MQTT',
    alertThreshold: 85,
  },
  collectedTonsToday: 14.8,
  weeklyBaseTons: [16.2, 15.4, 17.8, 16.9, 18.1, 15.7],
  bins: [
    { id: 'BIN-101', esp32Id: 'ESP32-N01', name: 'Central Market Circle', zone: 'Central', type: 'Mixed', fill: 92, capacityKg: 600, binDepthCm: 120, battery: 84, lastCollected: '6h ago', dispatchedTruck: 'KA-25-G-1042' },
    { id: 'BIN-102', esp32Id: 'ESP32-N02', name: 'Deshpande Nagar Main Rd', zone: 'Central', type: 'Dry/Recyclable', fill: 68, capacityKg: 500, binDepthCm: 120, battery: 91, lastCollected: '4h ago', dispatchedTruck: null },
    { id: 'BIN-103', esp32Id: 'ESP32-N03', name: 'Vidyanagar College Rd', zone: 'North', type: 'Wet/Organic', fill: 88, capacityKg: 550, binDepthCm: 120, battery: 76, lastCollected: '7h ago', dispatchedTruck: null },
    { id: 'BIN-104', esp32Id: 'ESP32-N04', name: 'Keshwapur Circle', zone: 'East', type: 'Mixed', fill: 45, capacityKg: 500, binDepthCm: 120, battery: 95, lastCollected: '2h ago', dispatchedTruck: null },
    { id: 'BIN-105', esp32Id: 'ESP32-N05', name: 'Unkal Lake Promenade', zone: 'North', type: 'Dry/Recyclable', fill: 79, capacityKg: 450, binDepthCm: 120, battery: 82, lastCollected: '5h ago', dispatchedTruck: null },
    { id: 'BIN-106', esp32Id: 'ESP32-N06', name: 'Gokul Road (Nehru Nagar)', zone: 'West', type: 'Wet/Organic', fill: 95, capacityKg: 600, binDepthCm: 120, battery: 63, lastCollected: '8h ago', dispatchedTruck: 'KA-63-G-0419' },
    { id: 'BIN-107', esp32Id: 'ESP32-N07', name: 'Gokul Road Central Hub', zone: 'West', type: 'Mixed', fill: 52, capacityKg: 500, binDepthCm: 120, battery: 89, lastCollected: '3h ago', dispatchedTruck: null },
    { id: 'BIN-108', esp32Id: 'ESP32-N08', name: 'Old Town Market', zone: 'South', type: 'Wet/Organic', fill: 86, capacityKg: 650, binDepthCm: 120, battery: 71, lastCollected: '6h ago', dispatchedTruck: null },
    { id: 'BIN-109', esp32Id: 'ESP32-N09', name: 'Industrial Estate Gate', zone: 'West', type: 'E-Waste/Dry', fill: 34, capacityKg: 400, binDepthCm: 120, battery: 97, lastCollected: '1h ago', dispatchedTruck: null },
    { id: 'BIN-110', esp32Id: 'ESP32-N10', name: 'North Bus Stand Hub', zone: 'North', type: 'Mixed', fill: 74, capacityKg: 500, binDepthCm: 120, battery: 88, lastCollected: '4h ago', dispatchedTruck: null },
  ],
  trucks: [
    { id: 'KA-25-G-1042', driver: 'Basavaraj Patil', zone: 'Central & South', status: 'En Route', loadKg: 1420, capacityKg: 3500, fuel: 78, assignedBins: ['BIN-101'] },
    { id: 'KA-25-G-1088', driver: 'Suresh Gowda', zone: 'North & East', status: 'Idle', loadKg: 680, capacityKg: 3500, fuel: 86, assignedBins: [] },
    { id: 'KA-63-G-0419', driver: 'Manjunath Naik', zone: 'West Corridor', status: 'Collecting', loadKg: 1950, capacityKg: 4000, fuel: 64, assignedBins: ['BIN-106'] },
    { id: 'KA-63-G-0522', driver: 'Prakash Desai', zone: 'Citywide Reserve', status: 'Idle', loadKg: 320, capacityKg: 3000, fuel: 92, assignedBins: [] },
  ],
  pickupLogs: [
    { id: 'VER-4012', binId: 'BIN-104', location: 'Keshwapur Circle', driver: 'Suresh Gowda', truckId: 'KA-25-G-1088', preFill: 91, collectedKg: 455, time: '2h ago' },
    { id: 'VER-4011', binId: 'BIN-109', location: 'Industrial Estate Gate', driver: 'Manjunath Naik', truckId: 'KA-63-G-0419', preFill: 88, collectedKg: 352, time: '1h ago' },
  ],
  reports: [
    { id: 'REP-204', locality: 'Old Town Market', category: 'Overflowing Bin', priority: 'High', reporter: 'Ananya Joshi', desc: 'Vegetable market wet waste bin overflowing near east entrance.', status: 'Open', time: '22 mins ago' },
    { id: 'REP-203', locality: 'Vidyanagar', category: 'Missed Pickup', priority: 'Medium', reporter: 'Vinayak Hegde', desc: 'Morning door-to-door van skipped 3rd cross lane.', status: 'In Progress', time: '1h ago' },
    { id: 'REP-202', locality: 'Deshpande Nagar', category: 'Damaged Bin', priority: 'Low', reporter: 'Meena Kulkarni', desc: 'Dry waste bin lid hinge loose near park gate.', status: 'Resolved', time: '3h ago' },
  ],
});

const loadInitialState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.bins) && Array.isArray(parsed.trucks)) {
        return {
          ...parsed,
          adminAuth:
            parsed.adminAuth && parsed.adminAuth.username && parsed.adminAuth.password
              ? parsed.adminAuth
              : { ...DEFAULT_ADMIN_AUTH },
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return getDefaultState();
};

const PALETTE = {
  mint: '#96E4D1',
  mintDeep: '#15806a',
  sky: '#8ABDE5',
  skyDeep: '#266ea6',
  lavender: '#A980FA',
  lavenderDeep: '#6b3fd4',
  pink: '#FF7AE3',
  pinkDeep: '#c423a4',
  dark: '#1b1630',
  darkAlt: '#241d40',
};

const getBinStatus = (fill, threshold) => {
  if (fill >= threshold) return 'critical';
  if (fill >= 60) return 'warning';
  return 'normal';
};

const statusBadgeStyle = (status) => {
  if (status === 'critical') return { backgroundColor: 'rgba(255, 122, 227, 0.24)', color: PALETTE.pinkDeep };
  if (status === 'warning') return { backgroundColor: 'rgba(169, 128, 250, 0.22)', color: PALETTE.lavenderDeep };
  return { backgroundColor: 'rgba(150, 228, 209, 0.32)', color: PALETTE.mintDeep };
};

const barFillColor = (status) => {
  if (status === 'critical') return PALETTE.pink;
  if (status === 'warning') return PALETTE.lavender;
  return PALETTE.mint;
};

const prioBadgeStyle = (priority) => {
  if (priority === 'High') return { backgroundColor: 'rgba(255, 122, 227, 0.24)', color: PALETTE.pinkDeep };
  if (priority === 'Medium') return { backgroundColor: 'rgba(169, 128, 250, 0.22)', color: PALETTE.lavenderDeep };
  return { backgroundColor: '#f1f5f9', color: '#475569' };
};

const repStatusStyle = (status) => {
  if (status === 'Resolved') return { backgroundColor: 'rgba(150, 228, 209, 0.32)', color: PALETTE.mintDeep };
  if (status === 'In Progress') return { backgroundColor: 'rgba(138, 189, 229, 0.32)', color: PALETTE.skyDeep };
  return { backgroundColor: 'rgba(169, 128, 250, 0.22)', color: PALETTE.lavenderDeep };
};

const truckStatusStyle = (status) => {
  if (status === 'Idle') return { backgroundColor: '#f1f5f9', color: '#475569' };
  if (status === 'Collecting') return { backgroundColor: 'rgba(169, 128, 250, 0.22)', color: PALETTE.lavenderDeep };
  return { backgroundColor: 'rgba(138, 189, 229, 0.32)', color: PALETTE.skyDeep };
};

const gradientBtnStyle = {
  background: `linear-gradient(135deg, ${PALETTE.sky} 0%, ${PALETTE.lavender} 100%)`,
  color: '#ffffff',
};

const cardStyle = {
  backgroundColor: 'rgba(255, 255, 255, 0.94)',
  borderColor: 'rgba(138, 189, 229, 0.32)',
  boxShadow: '0 6px 20px -8px rgba(169, 128, 250, 0.16)',
};

export default function App() {
  const [data, setData] = useState(loadInitialState);
  const [role, setRole] = useState('user'); // 'user' | 'admin'
  const [activeView, setActiveView] = useState('reports');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [simRunning, setSimRunning] = useState(true);
  const [lastSync, setLastSync] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  // Filters & search
  const [userReportFilter, setUserReportFilter] = useState('all');
  const [adminReportFilter, setAdminReportFilter] = useState('all');
  const [publicBinSearch, setPublicBinSearch] = useState('');
  const [binSearch, setBinSearch] = useState('');
  const [binZoneFilter, setBinZoneFilter] = useState('all');
  const [binTypeFilter, setBinTypeFilter] = useState('all');
  const [binStatusFilter, setBinStatusFilter] = useState('all');

  // Tracking lookup
  const [trackInput, setTrackInput] = useState('');
  const [trackQueried, setTrackQueried] = useState('');

  // Resident report form
  const [reportForm, setReportForm] = useState({
    locality: '',
    category: 'Overflowing Bin',
    priority: 'High',
    reporter: '',
    desc: '',
  });

  // Modals
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState(false);

  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [passwordDraft, setPasswordDraft] = useState({ username: '', currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordError, setPasswordError] = useState('');

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [locationDraft, setLocationDraft] = useState({ townName: '', protocol: 'Wi-Fi / MQTT', alertThreshold: 85 });

  const [showBinModal, setShowBinModal] = useState(false);
  const [editingBinId, setEditingBinId] = useState(null);
  const [binDraft, setBinDraft] = useState({ name: '', zone: 'Central', type: 'Mixed', esp32Id: '', capacityKg: 500, fill: 35 });

  const [showTruckModal, setShowTruckModal] = useState(false);
  const [editingTruckId, setEditingTruckId] = useState(null);
  const [truckDraft, setTruckDraft] = useState({ id: '', driver: '', zone: '', status: 'Idle', capacityKg: 3500, fuel: 85 });

  const [showEditReportModal, setShowEditReportModal] = useState(false);
  const [editingRepId, setEditingRepId] = useState(null);
  const [repDraft, setRepDraft] = useState({ locality: '', priority: 'Medium', status: 'Open', desc: '' });

  // Toasts
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }, [data]);

  // Live ESP32 ultrasonic simulation tick
  useEffect(() => {
    if (!simRunning) return undefined;
    const timer = setInterval(() => {
      setData((prev) => {
        if (prev.bins.length === 0) return prev;
        const idx = Math.floor(Math.random() * prev.bins.length);
        const nextBins = prev.bins.map((b, i) => {
          if (i !== idx || b.fill >= 100) return b;
          return { ...b, fill: Math.min(100, b.fill + Math.floor(Math.random() * 2) + 1) };
        });
        return { ...prev, bins: nextBins };
      });
      setLastSync(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 4000);
    return () => clearInterval(timer);
  }, [simRunning]);

  const threshold = Number(data.config.alertThreshold) || 85;
  const townName = data.config.townName || 'My Town';

  const criticalBins = useMemo(
    () => data.bins.filter((b) => b.fill >= threshold).sort((a, b) => b.fill - a.fill),
    [data.bins, threshold]
  );

  const avgFill = useMemo(() => {
    if (data.bins.length === 0) return 0;
    return Math.round(data.bins.reduce((sum, b) => sum + b.fill, 0) / data.bins.length);
  }, [data.bins]);

  const queuedBins = useMemo(
    () => data.trucks.reduce((sum, t) => sum + t.assignedBins.length, 0),
    [data.trucks]
  );

  const openReportsCount = useMemo(
    () => data.reports.filter((r) => r.status !== 'Resolved').length,
    [data.reports]
  );

  const skippedCount = Math.max(0, data.bins.length - criticalBins.length);
  const savedPct = data.bins.length > 0 ? Math.round((skippedCount / data.bins.length) * 100) : 0;
  const resolvedCount = data.reports.filter((r) => r.status === 'Resolved').length;
  const resolvedPct = data.reports.length > 0 ? Math.round((resolvedCount / data.reports.length) * 100) : 0;

  // Filtered lists
  const publicBins = useMemo(() => {
    const q = publicBinSearch.trim().toLowerCase();
    return data.bins.filter(
      (b) => !q || b.name.toLowerCase().includes(q) || b.zone.toLowerCase().includes(q) || b.id.toLowerCase().includes(q)
    );
  }, [data.bins, publicBinSearch]);

  const filteredAdminBins = useMemo(() => {
    const q = binSearch.trim().toLowerCase();
    return data.bins.filter((bin) => {
      const matchQ =
        !q ||
        bin.id.toLowerCase().includes(q) ||
        bin.name.toLowerCase().includes(q) ||
        (bin.esp32Id || '').toLowerCase().includes(q);
      const matchZone = binZoneFilter === 'all' || bin.zone === binZoneFilter;
      const matchType = binTypeFilter === 'all' || bin.type === binTypeFilter;
      const matchStatus = binStatusFilter === 'all' || getBinStatus(bin.fill, threshold) === binStatusFilter;
      return matchQ && matchZone && matchType && matchStatus;
    });
  }, [data.bins, binSearch, binZoneFilter, binTypeFilter, binStatusFilter, threshold]);

  const userReports = useMemo(
    () => data.reports.filter((r) => userReportFilter === 'all' || r.status === userReportFilter),
    [data.reports, userReportFilter]
  );

  const adminReports = useMemo(
    () => data.reports.filter((r) => adminReportFilter === 'all' || r.status === adminReportFilter),
    [data.reports, adminReportFilter]
  );

  const trackedReport = useMemo(() => {
    const q = trackQueried.trim().toUpperCase();
    if (!q) return null;
    return data.reports.find((r) => r.id.toUpperCase() === q) || 'NOT_FOUND';
  }, [data.reports, trackQueried]);

  // Chart datasets
  const zoneChartData = useMemo(() => {
    const zones = ['Central', 'North', 'East', 'West', 'South'];
    return zones.map((z) => {
      const zBins = data.bins.filter((b) => b.zone === z);
      const avg = zBins.length === 0 ? 0 : Math.round(zBins.reduce((s, b) => s + b.fill, 0) / zBins.length);
      return { zone: z, avgFill: avg };
    });
  }, [data.bins]);

  const streamChartData = useMemo(() => {
    const streams = ['Mixed', 'Wet/Organic', 'Dry/Recyclable', 'E-Waste/Dry'];
    const colors = [PALETTE.lavender, PALETTE.mint, PALETTE.sky, PALETTE.pink];
    return streams.map((st, idx) => ({
      name: st,
      value: data.bins.filter((b) => b.type === st).length,
      color: colors[idx],
    }));
  }, [data.bins]);

  const weeklyChartData = useMemo(() => {
    const labels = ['6d ago', '5d ago', '4d ago', '3d ago', '2d ago', 'Yesterday', 'Today'];
    const vals = [...data.weeklyBaseTons, Number(data.collectedTonsToday.toFixed(2))];
    return labels.map((day, idx) => ({ day, tons: vals[idx] }));
  }, [data.weeklyBaseTons, data.collectedTonsToday]);

  // Role helpers
  const switchToRole = (nextRole) => {
    setRole(nextRole);
    setActiveView(nextRole === 'admin' ? 'bins' : 'reports');
    setMobileMenuOpen(false);
  };

  const adminAuth = data.adminAuth || DEFAULT_ADMIN_AUTH;

  const handleAdminLoginSubmit = (e) => {
    e.preventDefault();
    if (loginForm.username.trim() === adminAuth.username && loginForm.password === adminAuth.password) {
      setLoginError(false);
      setShowAdminLogin(false);
      setLoginForm({ username: '', password: '' });
      switchToRole('admin');
      addToast(`Signed in as ${adminAuth.username}.`, 'success');
    } else {
      setLoginError(true);
    }
  };

  const openChangePasswordModal = () => {
    setPasswordDraft({
      username: adminAuth.username,
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setPasswordError('');
    setShowChangePasswordModal(true);
  };

  const handleSavePassword = (e) => {
    e.preventDefault();
    const cleanUser = passwordDraft.username.trim();
    if (!cleanUser) {
      setPasswordError('Admin username cannot be empty.');
      return;
    }
    if (passwordDraft.currentPassword !== adminAuth.password) {
      setPasswordError('Current password is incorrect.');
      return;
    }
    if (passwordDraft.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (passwordDraft.newPassword !== passwordDraft.confirmPassword) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }
    setData((prev) => ({
      ...prev,
      adminAuth: { username: cleanUser, password: passwordDraft.newPassword },
    }));
    setShowChangePasswordModal(false);
    setPasswordError('');
    addToast(`Updated admin credentials for ${cleanUser}.`, 'success');
  };

  // Actions
  const handleSubmitComplaint = (e) => {
    e.preventDefault();
    const newId = `REP-${205 + data.reports.length}`;
    const newRep = {
      id: newId,
      locality: reportForm.locality.trim(),
      category: reportForm.category,
      priority: reportForm.priority,
      reporter: reportForm.reporter.trim(),
      desc: reportForm.desc.trim(),
      status: 'Open',
      time: 'Just now',
    };
    setData((prev) => ({ ...prev, reports: [newRep, ...prev.reports] }));
    setReportForm({ locality: '', category: 'Overflowing Bin', priority: 'High', reporter: '', desc: '' });
    addToast(`Complaint submitted! Tracking ID: ${newId}`, 'success');
  };

  const handleEmptyBin = (binId) => {
    if (role !== 'admin') return;
    const bin = data.bins.find((b) => b.id === binId);
    if (!bin) return;
    const collectedKg = Math.round((bin.fill / 100) * bin.capacityKg);
    const assignedTruck = data.trucks.find((t) => t.id === bin.dispatchedTruck);
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setData((prev) => ({
      ...prev,
      collectedTonsToday: Number((prev.collectedTonsToday + collectedKg / 1000).toFixed(2)),
      pickupLogs: [
        {
          id: `VER-${4013 + prev.pickupLogs.length}`,
          binId: bin.id,
          location: bin.name,
          driver: assignedTruck ? assignedTruck.driver : 'Field Supervisor',
          truckId: assignedTruck ? assignedTruck.id : 'Manual Confirm',
          preFill: Math.round(bin.fill),
          collectedKg,
          time: nowTime,
        },
        ...prev.pickupLogs,
      ],
      bins: prev.bins.map((b) =>
        b.id === binId ? { ...b, fill: 4, lastCollected: 'Just now', dispatchedTruck: null } : b
      ),
      trucks: prev.trucks.map((t) => {
        const nextAssigned = t.assignedBins.filter((id) => id !== binId);
        return {
          ...t,
          assignedBins: nextAssigned,
          status: nextAssigned.length === 0 && t.status !== 'Idle' ? 'Idle' : t.status,
        };
      }),
    }));
    addToast(`${bin.id} emptied & pickup verified (+${collectedKg} kg).`, 'success');
  };

  const handleDispatchBin = (binId) => {
    if (role !== 'admin') return;
    const bin = data.bins.find((b) => b.id === binId);
    if (!bin) return;
    if (bin.dispatchedTruck) {
      addToast(`${bin.id} is already assigned to ${bin.dispatchedTruck}.`, 'info');
      return;
    }
    if (data.trucks.length === 0) {
      addToast('Add a vehicle in Fleet & OR-Tools first.', 'warning');
      return;
    }
    const chosen = [...data.trucks].sort((a, b) => a.assignedBins.length - b.assignedBins.length)[0];
    setData((prev) => ({
      ...prev,
      bins: prev.bins.map((b) => (b.id === binId ? { ...b, dispatchedTruck: chosen.id } : b)),
      trucks: prev.trucks.map((t) =>
        t.id === chosen.id
          ? { ...t, assignedBins: [...t.assignedBins, binId], status: 'En Route' }
          : t
      ),
    }));
    addToast(`Dispatched ${chosen.id} (${chosen.driver}) to ${bin.id}.`, 'info');
  };

  const handleAutoDispatch = () => {
    if (role !== 'admin') return;
    const unassigned = data.bins.filter((b) => b.fill >= threshold && !b.dispatchedTruck);
    if (unassigned.length === 0) {
      addToast(`All bins ≥ ${threshold}% already have vehicles assigned.`, 'info');
      return;
    }
    if (data.trucks.length === 0) {
      addToast('No vehicles available. Add a vehicle first.', 'warning');
      return;
    }
    setData((prev) => {
      const nextTrucks = prev.trucks.map((t) => ({ ...t, assignedBins: [...t.assignedBins] }));
      const nextBins = prev.bins.map((b) => ({ ...b }));
      unassigned.forEach((target) => {
        nextTrucks.sort((a, b) => a.assignedBins.length - b.assignedBins.length);
        const chosen = nextTrucks[0];
        if (chosen) {
          chosen.assignedBins.push(target.id);
          chosen.status = 'En Route';
          const binRef = nextBins.find((b) => b.id === target.id);
          if (binRef) binRef.dispatchedTruck = chosen.id;
        }
      });
      return { ...prev, bins: nextBins, trucks: nextTrucks };
    });
    addToast(`OR-Tools dispatched fleet to ${unassigned.length} critical bin${unassigned.length === 1 ? '' : 's'}.`, 'success');
  };

  const handleDeleteBin = (binId) => {
    if (role !== 'admin') return;
    setData((prev) => ({
      ...prev,
      bins: prev.bins.filter((b) => b.id !== binId),
      trucks: prev.trucks.map((t) => ({
        ...t,
        assignedBins: t.assignedBins.filter((id) => id !== binId),
      })),
    }));
    addToast(`Deleted smart bin ${binId}.`, 'warning');
  };

  const handleCompleteRun = (truckId) => {
    if (role !== 'admin') return;
    const truck = data.trucks.find((t) => t.id === truckId);
    if (!truck || truck.assignedBins.length === 0) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    let addedKg = 0;
    const newLogs = [];
    const servicedIds = new Set(truck.assignedBins);

    data.bins.forEach((b) => {
      if (servicedIds.has(b.id)) {
        const kg = Math.round((b.fill / 100) * b.capacityKg);
        addedKg += kg;
        newLogs.push({
          id: `VER-${4013 + data.pickupLogs.length + newLogs.length}`,
          binId: b.id,
          location: b.name,
          driver: truck.driver,
          truckId: truck.id,
          preFill: Math.round(b.fill),
          collectedKg: kg,
          time: nowTime,
        });
      }
    });

    setData((prev) => ({
      ...prev,
      collectedTonsToday: Number((prev.collectedTonsToday + addedKg / 1000).toFixed(2)),
      pickupLogs: [...newLogs, ...prev.pickupLogs],
      bins: prev.bins.map((b) =>
        servicedIds.has(b.id) ? { ...b, fill: 5, lastCollected: 'Just now', dispatchedTruck: null } : b
      ),
      trucks: prev.trucks.map((t) =>
        t.id === truckId
          ? {
              ...t,
              loadKg: Math.min(t.capacityKg, t.loadKg + addedKg),
              fuel: Math.max(15, t.fuel - 6),
              assignedBins: [],
              status: 'Idle',
            }
          : t
      ),
    }));
    addToast(`${truck.id} confirmed ${newLogs.length} pickup${newLogs.length === 1 ? '' : 's'} (+${addedKg} kg).`, 'success');
  };

  const handleUnloadTruck = (truckId) => {
    setData((prev) => ({
      ...prev,
      trucks: prev.trucks.map((t) =>
        t.id === truckId ? { ...t, loadKg: 0, fuel: Math.min(100, t.fuel + 15) } : t
      ),
    }));
    addToast(`${truckId} unloaded at depot.`, 'info');
  };

  const handleDeleteTruck = (truckId) => {
    setData((prev) => ({
      ...prev,
      trucks: prev.trucks.filter((t) => t.id !== truckId),
      bins: prev.bins.map((b) => (b.dispatchedTruck === truckId ? { ...b, dispatchedTruck: null } : b)),
    }));
    addToast(`Deleted vehicle ${truckId}.`, 'warning');
  };

  const handleDeleteLog = (logId) => {
    setData((prev) => ({ ...prev, pickupLogs: prev.pickupLogs.filter((l) => l.id !== logId) }));
    addToast(`Removed pickup log ${logId}.`, 'warning');
  };

  const handleUpdateReportStatus = (repId, status) => {
    setData((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === repId ? { ...r, status } : r)),
    }));
    addToast(status === 'Resolved' ? `${repId} resolved.` : `Crew assigned to ${repId}.`, status === 'Resolved' ? 'success' : 'info');
  };

  const handleDeleteReport = (repId) => {
    setData((prev) => ({ ...prev, reports: prev.reports.filter((r) => r.id !== repId) }));
    addToast(`Deleted complaint ${repId}.`, 'warning');
  };

  // Modal openers & savers
  const openLocationModal = () => {
    setLocationDraft({
      townName: data.config.townName,
      protocol: data.config.protocol,
      alertThreshold: data.config.alertThreshold,
    });
    setShowLocationModal(true);
  };

  const handleSaveLocation = (e) => {
    e.preventDefault();
    const cleanTown = locationDraft.townName.trim() || 'My Town';
    const cleanThresh = Math.min(95, Math.max(50, Number(locationDraft.alertThreshold) || 85));
    setData((prev) => ({
      ...prev,
      config: { townName: cleanTown, protocol: locationDraft.protocol, alertThreshold: cleanThresh },
    }));
    setShowLocationModal(false);
    addToast(`Updated settings for ${cleanTown} (${locationDraft.protocol}).`, 'success');
  };

  const openAddEditBin = (bin = null) => {
    if (bin) {
      setEditingBinId(bin.id);
      setBinDraft({
        name: bin.name,
        zone: bin.zone,
        type: bin.type,
        esp32Id: bin.esp32Id || 'ESP32-N01',
        capacityKg: bin.capacityKg,
        fill: Math.round(bin.fill),
      });
    } else {
      setEditingBinId(null);
      setBinDraft({
        name: '',
        zone: 'Central',
        type: 'Mixed',
        esp32Id: `ESP32-N${String(data.bins.length + 1).padStart(2, '0')}`,
        capacityKg: 500,
        fill: 35,
      });
    }
    setShowBinModal(true);
  };

  const handleSaveBin = (e) => {
    e.preventDefault();
    const cap = Math.max(100, Number(binDraft.capacityKg) || 500);
    const fill = Math.min(100, Math.max(0, Number(binDraft.fill) || 0));
    if (editingBinId) {
      setData((prev) => ({
        ...prev,
        bins: prev.bins.map((b) =>
          b.id === editingBinId
            ? { ...b, name: binDraft.name.trim(), zone: binDraft.zone, type: binDraft.type, esp32Id: binDraft.esp32Id.trim() || 'ESP32-N00', capacityKg: cap, fill }
            : b
        ),
      }));
      addToast(`Updated ${editingBinId}.`, 'success');
    } else {
      const newId = `BIN-${101 + data.bins.length + Math.floor(Math.random() * 50)}`;
      setData((prev) => ({
        ...prev,
        bins: [
          { id: newId, esp32Id: binDraft.esp32Id.trim() || 'ESP32-N00', name: binDraft.name.trim(), zone: binDraft.zone, type: binDraft.type, fill, capacityKg: cap, binDepthCm: 120, battery: 100, lastCollected: 'New', dispatchedTruck: null },
          ...prev.bins,
        ],
      }));
      addToast(`Added ${newId} at ${binDraft.name.trim()}.`, 'success');
    }
    setShowBinModal(false);
  };

  const openAddEditTruck = (truck = null) => {
    if (truck) {
      setEditingTruckId(truck.id);
      setTruckDraft({ id: truck.id, driver: truck.driver, zone: truck.zone, status: truck.status, capacityKg: truck.capacityKg, fuel: truck.fuel });
    } else {
      setEditingTruckId(null);
      setTruckDraft({ id: '', driver: '', zone: '', status: 'Idle', capacityKg: 3500, fuel: 85 });
    }
    setShowTruckModal(true);
  };

  const handleSaveTruck = (e) => {
    e.preventDefault();
    const cap = Math.max(1000, Number(truckDraft.capacityKg) || 3500);
    const fuel = Math.min(100, Math.max(5, Number(truckDraft.fuel) || 85));
    if (editingTruckId) {
      setData((prev) => ({
        ...prev,
        trucks: prev.trucks.map((t) =>
          t.id === editingTruckId
            ? { ...t, id: truckDraft.id.trim(), driver: truckDraft.driver.trim(), zone: truckDraft.zone.trim(), status: truckDraft.status, capacityKg: cap, fuel }
            : t
        ),
      }));
      addToast(`Updated vehicle ${truckDraft.id.trim()}.`, 'success');
    } else {
      setData((prev) => ({
        ...prev,
        trucks: [
          { id: truckDraft.id.trim(), driver: truckDraft.driver.trim(), zone: truckDraft.zone.trim(), status: truckDraft.status, loadKg: 0, capacityKg: cap, fuel, assignedBins: [] },
          ...prev.trucks,
        ],
      }));
      addToast(`Added vehicle ${truckDraft.id.trim()}.`, 'success');
    }
    setShowTruckModal(false);
  };

  const openEditReport = (rep) => {
    setEditingRepId(rep.id);
    setRepDraft({ locality: rep.locality, priority: rep.priority, status: rep.status, desc: rep.desc });
    setShowEditReportModal(true);
  };

  const handleSaveReport = (e) => {
    e.preventDefault();
    setData((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === editingRepId
          ? { ...r, locality: repDraft.locality.trim(), priority: repDraft.priority, status: repDraft.status, desc: repDraft.desc.trim() }
          : r
      ),
    }));
    setShowEditReportModal(false);
    addToast(`Updated complaint ${editingRepId}.`, 'success');
  };

  const handleExportCsv = () => {
    const headers = ['Bin ID', 'ESP32 Node', 'Location', 'Zone', 'Waste Stream', 'Fill (%)', 'Capacity (kg)', 'Battery (%)', 'Status', 'Assigned Truck'];
    const rows = data.bins.map((b) =>
      [b.id, b.esp32Id || 'ESP32', `"${b.name.replace(/"/g, '""')}"`, b.zone, b.type, Math.round(b.fill), b.capacityKg, b.battery, getBinStatus(b.fill, threshold), b.dispatchedTruck || 'None'].join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'swachhtrack_bins_telemetry.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    addToast('Exported smart bin records to CSV.', 'success');
  };

  const handleResetDemo = () => {
    setData(getDefaultState());
    addToast('Demo data reset to defaults.', 'info');
  };

  const viewMeta = {
    reports: { title: 'Resident Complaint & Status Portal', subtitle: `Report waste issues and follow live complaint status in ${townName}` },
    'public-status': { title: 'Public Bin & Pickup Status', subtitle: `Check live smart bin fill levels and driver-verified collections in ${townName}` },
    bins: { title: 'Smart Bins Registry', subtitle: `Add, edit, dispatch, empty, and manage ESP32 ultrasonic bins in ${townName}` },
    fleet: { title: 'Fleet & OR-Tools Dispatch', subtitle: `Manage collection vehicles, OR-Tools routes, and driver pickup logs in ${townName}` },
    'admin-reports': { title: 'Citizen Reports Management', subtitle: `Review, update, assign crews, and resolve resident complaints in ${townName}` },
    analytics: { title: 'Measured Outcomes & Export', subtitle: `Sensor-driven trial metrics, charts, and CSV export for ${townName}` },
  }[activeView];

  const NavItem = ({ view, icon: Icon, label, badge, badgeStyle }) => {
    const active = activeView === view;
    return (
      <button
        type="button"
        onClick={() => {
          setActiveView(view);
          setMobileMenuOpen(false);
        }}
        style={active ? gradientBtnStyle : undefined}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
          active ? 'text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
        }`}
      >
        <span className="flex items-center gap-3">
          <Icon className="w-4 h-4 shrink-0" />
          <span>{label}</span>
        </span>
        {badge !== undefined && (
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={badgeStyle}>
            {badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row antialiased"
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        background: 'linear-gradient(160deg, #effcf8 0%, #f3f7fd 45%, #f7f3ff 78%, #fff3fc 100%)',
        color: PALETTE.dark,
      }}
    >
      {/* Mobile Header */}
      <header
        className="lg:hidden sticky top-0 z-40 text-white px-4 py-3 flex items-center justify-between shadow-md"
        style={{ background: `linear-gradient(180deg, ${PALETTE.dark} 0%, ${PALETTE.darkAlt} 100%)` }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold shadow-sm"
            style={{ background: `linear-gradient(135deg, ${PALETTE.mint} 0%, ${PALETTE.sky} 45%, ${PALETTE.lavender} 100%)`, color: PALETTE.dark }}
          >
            <Recycle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold leading-tight tracking-tight">SwachhTrack</div>
            <div className="text-[11px] leading-tight" style={{ color: PALETTE.mint }}>
              {role === 'admin' ? 'Admin Portal' : 'Resident Portal'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          aria-label="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 text-slate-100 flex flex-col shrink-0 transform transition-transform duration-200 ease-out shadow-xl ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{
          background: `linear-gradient(180deg, ${PALETTE.dark} 0%, ${PALETTE.darkAlt} 100%)`,
          borderRight: '1px solid rgba(169, 128, 250, 0.22)',
        }}
      >
        <div
          className="p-5 flex items-center justify-between"
          style={{ borderBottom: '1px solid rgba(169, 128, 250, 0.22)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
              style={{ background: `linear-gradient(135deg, ${PALETTE.mint} 0%, ${PALETTE.sky} 45%, ${PALETTE.lavender} 100%)`, color: PALETTE.dark }}
            >
              <Recycle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">SwachhTrack</h1>
              <p className="text-xs font-medium" style={{ color: PALETTE.mint }}>{townName} Civic Grid</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Switcher */}
        <div className="px-3 pt-3">
          <div
            className="p-1 rounded-xl grid grid-cols-2 gap-1"
            style={{ backgroundColor: 'rgba(39, 32, 69, 0.9)', border: '1px solid rgba(138, 189, 229, 0.28)' }}
          >
            <button
              type="button"
              onClick={() => {
                if (role !== 'user') {
                  switchToRole('user');
                  addToast('Switched to Resident Portal.', 'info');
                }
              }}
              style={role === 'user' ? gradientBtnStyle : undefined}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition ${role === 'user' ? 'text-white' : 'text-slate-300 hover:text-white'}`}
            >
              Resident
            </button>
            <button
              type="button"
              onClick={() => {
                if (role !== 'admin') {
                  setLoginError(false);
                  setLoginForm({ username: '', password: '' });
                  setShowAdminLogin(true);
                }
              }}
              style={role === 'admin' ? gradientBtnStyle : undefined}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition ${role === 'admin' ? 'text-white' : 'text-slate-300 hover:text-white'}`}
            >
              Admin
            </button>
          </div>
          <p className="text-[11px] text-slate-400 px-1 mt-1.5">
            {role === 'admin' ? 'Admin: full system management' : 'Resident: report & track status'}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {role === 'user' ? (
            <>
              <NavItem
                view="reports"
                icon={MessageSquareWarning}
                label="Report & Track"
                badge={openReportsCount}
                badgeStyle={{ backgroundColor: 'rgba(169, 128, 250, 0.28)', color: '#d6c2ff' }}
              />
              <NavItem view="public-status" icon={CheckCircle2} label="Bin & Pickup Status" />
            </>
          ) : (
            <>
              <NavItem
                view="bins"
                icon={Trash2}
                label="Smart Bins"
                badge={criticalBins.length}
                badgeStyle={{ backgroundColor: 'rgba(255, 122, 227, 0.28)', color: '#ffb8f0' }}
              />
              <NavItem view="fleet" icon={Truck} label="Fleet & OR-Tools" />
              <NavItem
                view="admin-reports"
                icon={ClipboardList}
                label="Citizen Reports"
                badge={openReportsCount}
                badgeStyle={{ backgroundColor: 'rgba(169, 128, 250, 0.28)', color: '#d6c2ff' }}
              />
              <NavItem view="analytics" icon={BarChart3} label="Measured Outcomes" />
            </>
          )}
        </nav>

        {/* Sensor Feed Footer */}
        <div className="p-4 space-y-3" style={{ borderTop: '1px solid rgba(169, 128, 250, 0.22)' }}>
          <div
            className="rounded-xl p-3"
            style={{ backgroundColor: 'rgba(39, 32, 69, 0.9)', border: '1px solid rgba(138, 189, 229, 0.28)' }}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: simRunning ? PALETTE.mint : PALETTE.lavender }}
                />
                ESP32 Sensor Feed
              </span>
              <span className="text-[11px] font-medium" style={{ color: simRunning ? PALETTE.mint : '#d6c2ff' }}>
                {simRunning ? 'Live' : 'Paused'}
              </span>
            </div>
            {role === 'admin' ? (
              <button
                type="button"
                onClick={() => setSimRunning((v) => !v)}
                className="w-full py-1.5 px-3 rounded-lg text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-white transition flex items-center justify-center gap-1.5"
              >
                {simRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{simRunning ? 'Pause Simulation' : 'Resume Simulation'}</span>
              </button>
            ) : (
              <p className="text-[11px] text-slate-400">Live ultrasonic updates active</p>
            )}
          </div>
          <div className="text-[11px] text-slate-400 flex items-center justify-between px-1">
            <span>Last Sync:</span>
            <span className="font-mono text-slate-300">{lastSync}</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Bar */}
        <div
          className="px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            borderTop: '4px solid transparent',
            borderImage: `linear-gradient(90deg, ${PALETTE.mint} 0%, ${PALETTE.sky} 35%, ${PALETTE.lavender} 70%, ${PALETTE.pink} 100%) 1`,
            borderBottom: '1px solid rgba(138, 189, 229, 0.35)',
          }}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">{viewMeta.title}</h2>
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                style={
                  role === 'admin'
                    ? { backgroundColor: 'rgba(169, 128, 250, 0.22)', color: PALETTE.lavenderDeep }
                    : { backgroundColor: 'rgba(150, 228, 209, 0.32)', color: PALETTE.mintDeep }
                }
              >
                {role === 'admin' ? 'Admin Portal' : 'Resident Portal'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">{viewMeta.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {role === 'user' ? (
              <button
                type="button"
                onClick={() => {
                  setLoginError(false);
                  setLoginForm({ username: '', password: '' });
                  setShowAdminLogin(true);
                }}
                style={{ backgroundColor: PALETTE.darkAlt }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white shadow-sm hover:opacity-90 transition"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Login</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={openLocationModal}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 shadow-sm transition"
                >
                  <MapPin className="w-4 h-4" style={{ color: PALETTE.mintDeep }} />
                  <span>{townName}</span>
                </button>
                <button
                  type="button"
                  onClick={handleAutoDispatch}
                  style={gradientBtnStyle}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95 transition"
                >
                  <Route className="w-4 h-4" />
                  <span>Auto-Dispatch Critical</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAddEditBin(null)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Smart Bin</span>
                </button>
                <button
                  type="button"
                  onClick={openChangePasswordModal}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 shadow-sm transition"
                >
                  <KeyRound className="w-4 h-4" style={{ color: PALETTE.lavenderDeep }} />
                  <span>Change Password</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    switchToRole('user');
                    addToast('Signed out of Admin Portal.', 'info');
                  }}
                  style={{ backgroundColor: 'rgba(255, 122, 227, 0.16)', color: PALETTE.pinkDeep }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:opacity-90 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Exit Admin</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-6 flex-1">
          {/* KPI Cards */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="rounded-2xl p-4 border flex items-start justify-between" style={cardStyle}>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Smart Bins Online</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{data.bins.length}</p>
                <p className="text-xs text-slate-500 mt-1">Avg Fill: {avgFill}%</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(150, 228, 209, 0.25)', color: PALETTE.mintDeep }}>
                <Trash2 className="w-5 h-5" />
              </div>
            </div>

            <div className="rounded-2xl p-4 border flex items-start justify-between" style={cardStyle}>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Threshold Alerts</p>
                <p className="text-2xl font-extrabold mt-1" style={{ color: PALETTE.pinkDeep }}>{criticalBins.length}</p>
                <p className="text-xs text-slate-500 mt-1">Fill level &ge; {threshold}%</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(255, 122, 227, 0.18)', color: PALETTE.pinkDeep }}>
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>

            <div className="rounded-2xl p-4 border flex items-start justify-between" style={cardStyle}>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Verified Pickups</p>
                <p className="text-2xl font-extrabold mt-1" style={{ color: PALETTE.skyDeep }}>{data.pickupLogs.length}</p>
                <p className="text-xs text-slate-500 mt-1">{queuedBins} bin{queuedBins === 1 ? '' : 's'} queued</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(138, 189, 229, 0.24)', color: PALETTE.skyDeep }}>
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            <div className="rounded-2xl p-4 border flex items-start justify-between" style={cardStyle}>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Collected Today</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{data.collectedTonsToday.toFixed(2)} t</p>
                <p className="text-xs font-medium mt-1" style={{ color: PALETTE.lavenderDeep }}>
                  {openReportsCount} open report{openReportsCount === 1 ? '' : 's'}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(169, 128, 250, 0.18)', color: PALETTE.lavenderDeep }}>
                <Scale className="w-5 h-5" />
              </div>
            </div>
          </section>

          {/* RESIDENT VIEW 1: Report & Track */}
          {role === 'user' && activeView === 'reports' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="rounded-2xl border p-5 space-y-4" style={cardStyle}>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Report a Waste Issue</h3>
                  <p className="text-xs text-slate-500">Submit a complaint and receive a Tracking ID to follow resolution</p>
                </div>
                <form onSubmit={handleSubmitComplaint} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Ward / Locality</label>
                    <input
                      type="text"
                      required
                      value={reportForm.locality}
                      onChange={(e) => setReportForm((p) => ({ ...p, locality: e.target.value }))}
                      placeholder="e.g., Old Town Market"
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Issue Type</label>
                      <select
                        value={reportForm.category}
                        onChange={(e) => setReportForm((p) => ({ ...p, category: e.target.value }))}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                      >
                        <option value="Overflowing Bin">Overflowing Bin</option>
                        <option value="Missed Pickup">Missed Pickup</option>
                        <option value="Illegal Dumping">Illegal Dumping</option>
                        <option value="Damaged Bin">Damaged Bin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                      <select
                        value={reportForm.priority}
                        onChange={(e) => setReportForm((p) => ({ ...p, priority: e.target.value }))}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                      >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={reportForm.reporter}
                      onChange={(e) => setReportForm((p) => ({ ...p, reporter: e.target.value }))}
                      placeholder="e.g., Rajesh Kulkarni"
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                    <textarea
                      rows={3}
                      required
                      value={reportForm.desc}
                      onChange={(e) => setReportForm((p) => ({ ...p, desc: e.target.value }))}
                      placeholder="Describe landmark and issue..."
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                  </div>
                  <button
                    type="submit"
                    style={gradientBtnStyle}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold shadow-sm hover:opacity-95 transition"
                  >
                    Submit Complaint
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 rounded-2xl border p-5 space-y-4" style={cardStyle}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Track Complaint Status</h3>
                    <p className="text-xs text-slate-500">Follow your submitted reports from intake to verified resolution</p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {['all', 'Open', 'In Progress', 'Resolved'].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setUserReportFilter(f)}
                        style={userReportFilter === f ? { backgroundColor: PALETTE.darkAlt, color: '#fff' } : undefined}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          userReportFilter === f ? '' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {f === 'all' ? 'All' : f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">Check by Tracking ID</span>
                    <span className="text-[11px] text-slate-500">Try REP-204, REP-203, or your new ID</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={trackInput}
                      onChange={(e) => setTrackInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          setTrackQueried(trackInput);
                        }
                      }}
                      placeholder="Enter Tracking ID (e.g., REP-204)..."
                      className="flex-1 px-3 py-1.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                    <button
                      type="button"
                      onClick={() => setTrackQueried(trackInput)}
                      style={{ backgroundColor: PALETTE.darkAlt }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white transition"
                    >
                      Track
                    </button>
                  </div>
                  {trackQueried.trim() !== '' && (
                    <div className="text-xs p-3 rounded-xl bg-white border border-slate-200">
                      {trackedReport === 'NOT_FOUND' ? (
                        <span className="font-semibold" style={{ color: PALETTE.pinkDeep }}>
                          No complaint found with ID &ldquo;{trackQueried.trim().toUpperCase()}&rdquo;. Try REP-204.
                        </span>
                      ) : (
                        trackedReport && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <strong className="text-slate-900">
                                {trackedReport.id} &mdash; {trackedReport.category} ({trackedReport.locality})
                              </strong>
                              <span className="font-bold" style={{ color: PALETTE.mintDeep }}>{trackedReport.status}</span>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
                              <div className="py-1 rounded-lg" style={{ backgroundColor: 'rgba(150, 228, 209, 0.32)', color: PALETTE.mintDeep }}>1. Reported</div>
                              <div className="py-1 rounded-lg" style={trackedReport.status !== 'Open' ? { backgroundColor: 'rgba(138, 189, 229, 0.32)', color: PALETTE.skyDeep } : { backgroundColor: '#f1f5f9', color: '#94a3b8' }}>2. Crew Assigned</div>
                              <div className="py-1 rounded-lg" style={trackedReport.status === 'Resolved' ? gradientBtnStyle : { backgroundColor: '#f1f5f9', color: '#94a3b8' }}>3. Resolved</div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {userReports.length === 0 ? (
                    <div className="py-8 text-center text-sm text-slate-400">No complaints in this status category.</div>
                  ) : (
                    userReports.map((rep) => {
                      const step = rep.status === 'Resolved' ? 3 : rep.status === 'In Progress' ? 2 : 1;
                      return (
                        <div key={rep.id} className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2.5">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-900">{rep.id}</span>
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={prioBadgeStyle(rep.priority)}>{rep.priority}</span>
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={repStatusStyle(rep.status)}>{rep.status}</span>
                              </div>
                              <h4 className="text-sm font-bold text-slate-900 mt-1">{rep.category} &mdash; {rep.locality}</h4>
                            </div>
                            <span className="text-xs text-slate-400">{rep.time}</span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600">{rep.desc}</p>
                          <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-semibold pt-1">
                            <div className="py-1 rounded-lg" style={{ backgroundColor: 'rgba(150, 228, 209, 0.32)', color: PALETTE.mintDeep }}>1. Reported</div>
                            <div className="py-1 rounded-lg" style={step >= 2 ? { backgroundColor: 'rgba(138, 189, 229, 0.32)', color: PALETTE.skyDeep } : { backgroundColor: '#f1f5f9', color: '#94a3b8' }}>2. Crew Assigned</div>
                            <div className="py-1 rounded-lg" style={step >= 3 ? gradientBtnStyle : { backgroundColor: '#f1f5f9', color: '#94a3b8' }}>3. Resolved</div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* RESIDENT VIEW 2: Public Bin & Pickup Status */}
          {role === 'user' && activeView === 'public-status' && (
            <div className="space-y-4">
              <div className="rounded-2xl border p-5 space-y-4" style={cardStyle}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Neighborhood Smart Bin Status</h3>
                    <p className="text-xs text-slate-500">Live read-only fill levels from ESP32 ultrasonic sensors</p>
                  </div>
                  <input
                    type="text"
                    value={publicBinSearch}
                    onChange={(e) => setPublicBinSearch(e.target.value)}
                    placeholder="Search locality or zone..."
                    className="px-3 py-1.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                        <th className="py-2.5 px-3">Bin &amp; Locality</th>
                        <th className="py-2.5 px-3">Zone &amp; Stream</th>
                        <th className="py-2.5 px-3">Fill Level</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Last Collected</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {publicBins.length === 0 ? (
                        <tr><td colSpan={5} className="py-6 text-center text-slate-400">No matching bins found.</td></tr>
                      ) : (
                        publicBins.map((bin) => {
                          const st = getBinStatus(bin.fill, threshold);
                          return (
                            <tr key={bin.id} className="hover:bg-slate-50/70">
                              <td className="py-2.5 px-3">
                                <strong className="text-slate-900">{bin.id}</strong>
                                <div className="text-xs text-slate-500">{bin.name}</div>
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="font-semibold text-slate-800">{bin.zone}</div>
                                <div className="text-xs text-slate-500">{bin.type}</div>
                              </td>
                              <td className="py-2.5 px-3 min-w-[130px]">
                                <div className="text-xs font-semibold mb-1">{Math.round(bin.fill)}%</div>
                                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, Math.round(bin.fill))}%`, backgroundColor: barFillColor(st) }} />
                                </div>
                              </td>
                              <td className="py-2.5 px-3">
                                <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold capitalize" style={statusBadgeStyle(st)}>{st}</span>
                              </td>
                              <td className="py-2.5 px-3 text-xs text-slate-500">{bin.lastCollected}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border p-5 space-y-3" style={cardStyle}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Verified Driver Pickups</h3>
                    <p className="text-xs text-slate-500">Confirmations logged by drivers so residents can verify collection took place</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: 'rgba(150, 228, 209, 0.32)', color: PALETTE.mintDeep }}>
                    {data.pickupLogs.length} Verified
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                        <th className="py-2.5 px-3">Confirmation ID</th>
                        <th className="py-2.5 px-3">Bin &amp; Location</th>
                        <th className="py-2.5 px-3">Driver &amp; Vehicle</th>
                        <th className="py-2.5 px-3">Collected</th>
                        <th className="py-2.5 px-3">Verified At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.pickupLogs.length === 0 ? (
                        <tr><td colSpan={5} className="py-6 text-center text-slate-400">No verified pickups recorded yet.</td></tr>
                      ) : (
                        data.pickupLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 font-mono font-bold" style={{ color: PALETTE.mintDeep }}>{log.id}</td>
                            <td className="py-2.5 px-3"><strong className="text-slate-900">{log.binId}</strong> <span className="text-slate-500">&bull; {log.location}</span></td>
                            <td className="py-2.5 px-3 text-slate-700">{log.driver} <span className="text-slate-400">({log.truckId})</span></td>
                            <td className="py-2.5 px-3 font-semibold text-slate-800">+{log.collectedKg} kg</td>
                            <td className="py-2.5 px-3 text-slate-500">{log.time}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ADMIN VIEW 1: Smart Bins Management */}
          {role === 'admin' && activeView === 'bins' && (
            <div className="rounded-2xl border p-4 space-y-4" style={cardStyle}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">ESP32 Ultrasonic Smart Bins</h3>
                  <p className="text-xs text-slate-500">Add, inspect, edit, dispatch, empty, or remove municipal smart bins</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: 'rgba(150, 228, 209, 0.32)', color: PALETTE.mintDeep }}>
                  {data.bins.length} Bins
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={binSearch}
                    onChange={(e) => setBinSearch(e.target.value)}
                    placeholder="Search bin ID, ESP32, or locality..."
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                </div>
                <select value={binZoneFilter} onChange={(e) => setBinZoneFilter(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white">
                  <option value="all">All Zones</option>
                  <option value="Central">Central Zone</option>
                  <option value="North">North Zone</option>
                  <option value="East">East Zone</option>
                  <option value="West">West Zone</option>
                  <option value="South">South Zone</option>
                </select>
                <select value={binTypeFilter} onChange={(e) => setBinTypeFilter(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white">
                  <option value="all">All Waste Streams</option>
                  <option value="Mixed">Mixed Municipal</option>
                  <option value="Wet/Organic">Wet / Organic</option>
                  <option value="Dry/Recyclable">Dry / Recyclable</option>
                  <option value="E-Waste/Dry">E-Waste / Dry</option>
                </select>
                <select value={binStatusFilter} onChange={(e) => setBinStatusFilter(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white">
                  <option value="all">All Fill Statuses</option>
                  <option value="critical">Critical (&ge; Threshold)</option>
                  <option value="warning">Warning (60% &ndash; Threshold)</option>
                  <option value="normal">Normal (&lt; 60%)</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-3">Bin ID &amp; Location</th>
                      <th className="py-3 px-3">Zone &amp; Stream</th>
                      <th className="py-3 px-3">Fill Level</th>
                      <th className="py-3 px-3">ESP32 / HC-SR04</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredAdminBins.length === 0 ? (
                      <tr><td colSpan={6} className="py-8 text-center text-slate-400">No smart bins match your current filters.</td></tr>
                    ) : (
                      filteredAdminBins.map((bin) => {
                        const st = getBinStatus(bin.fill, threshold);
                        const distCm = Math.max(4, Math.round((1 - bin.fill / 100) * (bin.binDepthCm || 120)));
                        return (
                          <tr key={bin.id} className="hover:bg-slate-50/80 transition">
                            <td className="py-3 px-3">
                              <div className="font-bold text-slate-900">{bin.id}</div>
                              <div className="text-xs text-slate-500">{bin.name}</div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="text-xs font-semibold text-slate-800">{bin.zone} Zone</div>
                              <div className="text-xs text-slate-500">{bin.type}</div>
                            </td>
                            <td className="py-3 px-3 min-w-[140px]">
                              <div className="flex items-center justify-between text-xs font-semibold mb-1">
                                <span>{Math.round(bin.fill)}%</span>
                                <span className="text-slate-400 font-normal">{Math.round((bin.fill / 100) * bin.capacityKg)}/{bin.capacityKg} kg</span>
                              </div>
                              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full rounded-full" style={{ width: `${Math.min(100, Math.round(bin.fill))}%`, backgroundColor: barFillColor(st) }} />
                              </div>
                            </td>
                            <td className="py-3 px-3 text-xs text-slate-600">
                              <div><strong>{bin.esp32Id || 'ESP32'}</strong> &bull; {distCm} cm</div>
                              <div className="text-slate-400">Bat: {bin.battery}% &bull; {bin.lastCollected}</div>
                            </td>
                            <td className="py-3 px-3">
                              <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold capitalize" style={statusBadgeStyle(st)}>{st}</span>
                              {bin.dispatchedTruck && <div className="text-[11px] font-medium mt-1" style={{ color: PALETTE.skyDeep }}>{bin.dispatchedTruck}</div>}
                            </td>
                            <td className="py-3 px-3 text-right whitespace-nowrap space-x-1">
                              <button type="button" onClick={() => openAddEditBin(bin)} className="px-2.5 py-1 rounded-lg text-xs font-semibold transition" style={{ backgroundColor: 'rgba(138, 189, 229, 0.22)', color: PALETTE.skyDeep }}>Edit</button>
                              <button type="button" onClick={() => handleDispatchBin(bin.id)} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition">Dispatch</button>
                              <button type="button" onClick={() => handleEmptyBin(bin.id)} style={gradientBtnStyle} className="px-2.5 py-1 rounded-lg text-xs font-semibold transition">Empty</button>
                              <button type="button" onClick={() => handleDeleteBin(bin.id)} className="px-2 py-1 rounded-lg text-xs font-semibold transition" style={{ backgroundColor: 'rgba(255, 122, 227, 0.18)', color: PALETTE.pinkDeep }}>Delete</button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ADMIN VIEW 2: Fleet & OR-Tools */}
          {role === 'admin' && activeView === 'fleet' && (
            <div className="space-y-4">
              <div className="rounded-2xl border p-5 space-y-4" style={cardStyle}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold" style={{ backgroundColor: 'rgba(138, 189, 229, 0.32)', color: PALETTE.skyDeep }}>Google OR-Tools VRP</span>
                      <h3 className="text-base font-bold text-slate-900">Dynamic Route Plan vs. Fixed Schedule</h3>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">Skips low-fill bins and orders threshold-crossed stops to avoid unnecessary visits</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => openAddEditTruck(null)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition">
                      <Plus className="w-4 h-4" />
                      <span>Add Vehicle</span>
                    </button>
                    <button type="button" onClick={handleAutoDispatch} style={gradientBtnStyle} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition">
                      <Cpu className="w-4 h-4" />
                      <span>Plan &amp; Dispatch (OR-Tools)</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <div className="text-[11px] font-semibold text-slate-500 uppercase">Fixed-Schedule Visits</div>
                    <div className="text-lg font-extrabold text-slate-800 mt-0.5">{data.bins.length} stops</div>
                    <div className="text-[11px] text-slate-400">All bins visited blindly</div>
                  </div>
                  <div className="p-3 rounded-xl border" style={{ backgroundColor: 'rgba(150, 228, 209, 0.22)', borderColor: PALETTE.mint }}>
                    <div className="text-[11px] font-semibold uppercase" style={{ color: PALETTE.mintDeep }}>OR-Tools Dynamic Visits</div>
                    <div className="text-lg font-extrabold mt-0.5" style={{ color: PALETTE.mintDeep }}>{criticalBins.length} stops</div>
                    <div className="text-[11px]" style={{ color: PALETTE.mintDeep }}>Threshold-crossed only</div>
                  </div>
                  <div className="p-3 rounded-xl border" style={{ backgroundColor: 'rgba(138, 189, 229, 0.22)', borderColor: PALETTE.sky }}>
                    <div className="text-[11px] font-semibold uppercase" style={{ color: PALETTE.skyDeep }}>Empty Visits Avoided</div>
                    <div className="text-lg font-extrabold mt-0.5" style={{ color: PALETTE.skyDeep }}>{savedPct}%</div>
                    <div className="text-[11px]" style={{ color: PALETTE.skyDeep }}>{skippedCount} low-fill bins skipped</div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200/70" style={{ backgroundColor: 'rgba(169, 128, 250, 0.16)' }}>
                    <div className="text-[11px] font-semibold uppercase" style={{ color: PALETTE.lavenderDeep }}>ESP32 Link &amp; Threshold</div>
                    <div className="text-lg font-extrabold mt-0.5" style={{ color: PALETTE.lavenderDeep }}>{threshold}%</div>
                    <div className="text-[11px] text-slate-500">{data.config.protocol}</div>
                  </div>
                </div>

                <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                  {criticalBins.length === 0 ? (
                    <>No bins currently exceed the <strong>{threshold}%</strong> ESP32 threshold in {townName}.</>
                  ) : (
                    <>
                      <strong>OR-Tools Optimized Pickup Order ({criticalBins.length} priority stops):</strong>{' '}
                      {criticalBins.map((b, i) => (
                        <span key={b.id}>
                          {i > 0 && ' → '}
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-white border border-slate-200 mx-0.5 font-semibold">
                            {i + 1}. {b.id} ({Math.round(b.fill)}%)
                          </span>
                        </span>
                      ))}
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.trucks.map((truck) => {
                  const loadPct = truck.capacityKg > 0 ? Math.min(100, Math.round((truck.loadKg / truck.capacityKg) * 100)) : 0;
                  return (
                    <div key={truck.id} className="rounded-2xl border p-5 space-y-4" style={cardStyle}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-base font-bold text-slate-900">{truck.id}</h4>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold" style={truckStatusStyle(truck.status)}>{truck.status}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">Driver: <strong>{truck.driver}</strong> &bull; {truck.zone}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => openAddEditTruck(truck)} className="px-2 py-1 rounded-lg text-xs font-semibold" style={{ backgroundColor: 'rgba(138, 189, 229, 0.22)', color: PALETTE.skyDeep }}>Edit</button>
                          <button type="button" onClick={() => handleDeleteTruck(truck.id)} className="px-2 py-1 rounded-lg text-xs font-semibold" style={{ backgroundColor: 'rgba(255, 122, 227, 0.18)', color: PALETTE.pinkDeep }}>Delete</button>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                          <span>Compactor Load (Fuel: {truck.fuel}%)</span>
                          <span>{truck.loadKg} / {truck.capacityKg} kg ({loadPct}%)</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${loadPct}%`, backgroundColor: PALETTE.sky }} />
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-600 mb-1.5">Assigned Pickups ({truck.assignedBins.length})</div>
                        <div className="flex flex-wrap gap-1.5">
                          {truck.assignedBins.length === 0 ? (
                            <span className="text-xs text-slate-400">No bins assigned</span>
                          ) : (
                            truck.assignedBins.map((bid) => (
                              <span key={bid} className="px-2 py-0.5 rounded-md text-xs font-semibold border" style={{ backgroundColor: 'rgba(150, 228, 209, 0.22)', borderColor: PALETTE.mint, color: PALETTE.mintDeep }}>
                                {bid}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          disabled={truck.assignedBins.length === 0}
                          onClick={() => handleCompleteRun(truck.id)}
                          style={gradientBtnStyle}
                          className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition disabled:opacity-40"
                        >
                          Confirm &amp; Complete Run
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUnloadTruck(truck.id)}
                          className="py-2 px-3 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                        >
                          Unload Depot
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl border p-5 space-y-3" style={cardStyle}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Verified Driver Pickup Log</h3>
                    <p className="text-xs text-slate-500">Supervisor record of driver-confirmed collections</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: 'rgba(150, 228, 209, 0.32)', color: PALETTE.mintDeep }}>
                    {data.pickupLogs.length} Verified
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                        <th className="py-2.5 px-3">Confirmation ID</th>
                        <th className="py-2.5 px-3">Bin &amp; Location</th>
                        <th className="py-2.5 px-3">Driver &amp; Vehicle</th>
                        <th className="py-2.5 px-3">Pre-Fill &rarr; Collected</th>
                        <th className="py-2.5 px-3">Verified At</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.pickupLogs.length === 0 ? (
                        <tr><td colSpan={6} className="py-6 text-center text-slate-400">No driver-confirmed pickups logged yet.</td></tr>
                      ) : (
                        data.pickupLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 font-mono font-bold" style={{ color: PALETTE.mintDeep }}>{log.id}</td>
                            <td className="py-2.5 px-3"><strong className="text-slate-900">{log.binId}</strong> <span className="text-slate-500">&bull; {log.location}</span></td>
                            <td className="py-2.5 px-3 text-slate-700">{log.driver} <span className="text-slate-400">({log.truckId})</span></td>
                            <td className="py-2.5 px-3 font-semibold text-slate-800">{log.preFill}% &rarr; +{log.collectedKg} kg</td>
                            <td className="py-2.5 px-3 text-slate-500">{log.time}</td>
                            <td className="py-2.5 px-3 text-right">
                              <button type="button" onClick={() => handleDeleteLog(log.id)} className="px-2 py-1 rounded-lg text-xs font-semibold" style={{ backgroundColor: 'rgba(255, 122, 227, 0.18)', color: PALETTE.pinkDeep }}>Delete</button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ADMIN VIEW 3: Citizen Reports Management */}
          {role === 'admin' && activeView === 'admin-reports' && (
            <div className="rounded-2xl border p-5 space-y-4" style={cardStyle}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Admin Complaint Management Queue</h3>
                  <p className="text-xs text-slate-500">Edit complaints, assign field crews, mark resolved, or remove entries</p>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {['all', 'Open', 'In Progress', 'Resolved'].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setAdminReportFilter(f)}
                      style={adminReportFilter === f ? { backgroundColor: PALETTE.darkAlt, color: '#fff' } : undefined}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        adminReportFilter === f ? '' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {f === 'all' ? 'All' : f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                {adminReports.length === 0 ? (
                  <div className="py-8 text-center text-sm text-slate-400">No citizen complaints in this queue.</div>
                ) : (
                  adminReports.map((rep) => (
                    <div key={rep.id} className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900">{rep.id}</span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={prioBadgeStyle(rep.priority)}>{rep.priority}</span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={repStatusStyle(rep.status)}>{rep.status}</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 mt-1">{rep.category} &mdash; {rep.locality}</h4>
                        </div>
                        <span className="text-xs text-slate-400">{rep.time}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600">{rep.desc}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-xs text-slate-500">Resident: <strong>{rep.reporter}</strong></span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button type="button" onClick={() => openEditReport(rep)} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ backgroundColor: 'rgba(138, 189, 229, 0.22)', color: PALETTE.skyDeep }}>Edit</button>
                          {rep.status === 'Open' && (
                            <button type="button" onClick={() => handleUpdateReportStatus(rep.id, 'In Progress')} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ backgroundColor: PALETTE.sky, color: PALETTE.dark }}>Assign Crew</button>
                          )}
                          {rep.status !== 'Resolved' && (
                            <button type="button" onClick={() => handleUpdateReportStatus(rep.id, 'Resolved')} style={gradientBtnStyle} className="px-2.5 py-1 rounded-lg text-xs font-semibold">Resolve</button>
                          )}
                          <button type="button" onClick={() => handleDeleteReport(rep.id)} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ backgroundColor: 'rgba(255, 122, 227, 0.18)', color: PALETTE.pinkDeep }}>Delete</button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ADMIN VIEW 4: Measured Outcomes & Charts */}
          {role === 'admin' && activeView === 'analytics' && (
            <div className="space-y-4">
              <div className="rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3" style={cardStyle}>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Measured Trial Outcomes &amp; Data Export</h3>
                  <p className="text-xs text-slate-500">Live charts synchronized with smart bin records and driver pickups</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={handleExportCsv} style={gradientBtnStyle} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition">
                    <Download className="w-4 h-4" />
                    <span>Export Bins CSV</span>
                  </button>
                  <button type="button" onClick={handleResetDemo} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset Demo Data</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 rounded-2xl border p-5 space-y-3" style={cardStyle}>
                  <h4 className="text-sm font-bold text-slate-900">Measured Outcomes (Sensor-Driven vs. Fixed Schedule)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl border" style={{ backgroundColor: 'rgba(150, 228, 209, 0.22)', borderColor: PALETTE.mint }}>
                      <div className="text-[11px] font-semibold uppercase" style={{ color: PALETTE.mintDeep }}>Empty Visits Avoided</div>
                      <div className="text-xl font-extrabold mt-1" style={{ color: PALETTE.mintDeep }}>{savedPct}%</div>
                      <div className="text-[11px] text-slate-500">Bins below threshold</div>
                    </div>
                    <div className="p-3 rounded-xl border" style={{ backgroundColor: 'rgba(138, 189, 229, 0.22)', borderColor: PALETTE.sky }}>
                      <div className="text-[11px] font-semibold uppercase" style={{ color: PALETTE.skyDeep }}>OR-Tools Stops</div>
                      <div className="text-xl font-extrabold mt-1" style={{ color: PALETTE.skyDeep }}>{criticalBins.length}</div>
                      <div className="text-[11px] text-slate-500">Threshold-crossed bins</div>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200" style={{ backgroundColor: 'rgba(169, 128, 250, 0.16)' }}>
                      <div className="text-[11px] font-semibold uppercase" style={{ color: PALETTE.lavenderDeep }}>Verified Pickups</div>
                      <div className="text-xl font-extrabold mt-1" style={{ color: PALETTE.lavenderDeep }}>{data.pickupLogs.length}</div>
                      <div className="text-[11px] text-slate-500">Driver-confirmed logs</div>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200" style={{ backgroundColor: 'rgba(255, 122, 227, 0.16)' }}>
                      <div className="text-[11px] font-semibold uppercase" style={{ color: PALETTE.pinkDeep }}>Complaint Resolution</div>
                      <div className="text-xl font-extrabold mt-1" style={{ color: PALETTE.pinkDeep }}>{resolvedPct}%</div>
                      <div className="text-[11px] text-slate-500">Resident portal rate</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border p-5 space-y-2" style={cardStyle}>
                  <h4 className="text-sm font-bold text-slate-900">System Scope &amp; Trial Limitations</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Bin fill levels are measured with <strong>ESP32 + HC-SR04 ultrasonic sensors</strong>, sent over <strong>{data.config.protocol}</strong>, routed using <strong>Google OR-Tools</strong>, and confirmed by drivers in this React application.
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed pt-1 border-t border-slate-100">
                    <strong>Trial Limitation:</strong> Limited by its small trial scale on uneven waste surfaces, yet shows how a low-cost solution improves transparency and collection efficiency.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-2xl border p-5" style={cardStyle}>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">Average Fill Level by Municipal Zone (%)</h4>
                  <p className="text-xs text-slate-500 mb-4">Updated dynamically from active ESP32 bin records</p>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={zoneChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="zone" fontSize={12} />
                        <YAxis domain={[0, 100]} unit="%" fontSize={12} />
                        <Tooltip formatter={(v) => [`${v}%`, 'Avg Fill']} />
                        <Bar dataKey="avgFill" radius={[8, 8, 0, 0]}>
                          {zoneChartData.map((entry) => (
                            <Cell
                              key={entry.zone}
                              fill={entry.avgFill >= threshold ? PALETTE.pink : entry.avgFill >= 60 ? PALETTE.lavender : PALETTE.mint}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl border p-5" style={cardStyle}>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">Waste Stream Distribution (Smart Bins)</h4>
                  <p className="text-xs text-slate-500 mb-4">Active bin deployment by waste category</p>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={streamChartData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
                          {streamChartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-2 rounded-2xl border p-5" style={cardStyle}>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">7-Day Municipal Waste Collection Trend (Metric Tons)</h4>
                  <p className="text-xs text-slate-500 mb-4">Today&apos;s value updates live as bins are emptied or fleet runs complete</p>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={weeklyChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="day" fontSize={12} />
                        <YAxis fontSize={12} />
                        <Tooltip formatter={(v) => [`${v} t`, 'Collected']} />
                        <Area type="monotone" dataKey="tons" stroke={PALETTE.lavender} fill="rgba(150, 228, 209, 0.4)" strokeWidth={2.5} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Admin Login Modal */}
      {showAdminLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Admin Portal Sign-In</h3>
                <p className="text-xs text-slate-500">Supervisor access to manage bins, fleet, and complaints</p>
              </div>
              <button type="button" onClick={() => setShowAdminLogin(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAdminLoginSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                <input type="text" required value={loginForm.username} onChange={(e) => setLoginForm((p) => ({ ...p, username: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input type="password" required value={loginForm.password} onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
              </div>
              {loginError && <p className="text-xs font-semibold" style={{ color: PALETTE.pinkDeep }}>Invalid username or password.</p>}
              <div className="flex justify-end gap-2 pt-1">
                <button type="button" onClick={() => setShowAdminLogin(false)} className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700">Cancel</button>
                <button type="submit" style={gradientBtnStyle} className="px-4 py-2 rounded-xl text-sm font-semibold">Sign In</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Location & ESP32 Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Town Location &amp; ESP32 Settings</h3>
                <p className="text-xs text-slate-500">Set your town, sensor link protocol, and alert threshold</p>
              </div>
              <button type="button" onClick={() => setShowLocationModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveLocation} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Town / Municipality Name</label>
                <input type="text" required value={locationDraft.townName} onChange={(e) => setLocationDraft((p) => ({ ...p, townName: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ESP32 Transmission</label>
                  <select value={locationDraft.protocol} onChange={(e) => setLocationDraft((p) => ({ ...p, protocol: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white">
                    <option value="Wi-Fi / MQTT">Wi-Fi / MQTT</option>
                    <option value="LoRaWAN">LoRaWAN</option>
                    <option value="GSM / GPRS">GSM / GPRS</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Alert Threshold (%)</label>
                  <input type="number" min={50} max={95} required value={locationDraft.alertThreshold} onChange={(e) => setLocationDraft((p) => ({ ...p, alertThreshold: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowLocationModal(false)} className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700">Cancel</button>
                <button type="submit" style={gradientBtnStyle} className="px-4 py-2 rounded-xl text-sm font-semibold">Save Settings</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Bin Modal */}
      {showBinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">{editingBinId ? `Edit ${editingBinId}` : 'Add Smart Bin'}</h3>
              <button type="button" onClick={() => setShowBinModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveBin} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location / Landmark Name</label>
                <input type="text" required value={binDraft.name} onChange={(e) => setBinDraft((p) => ({ ...p, name: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Zone</label>
                  <select value={binDraft.zone} onChange={(e) => setBinDraft((p) => ({ ...p, zone: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white">
                    <option value="Central">Central</option>
                    <option value="North">North</option>
                    <option value="East">East</option>
                    <option value="West">West</option>
                    <option value="South">South</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Waste Stream</label>
                  <select value={binDraft.type} onChange={(e) => setBinDraft((p) => ({ ...p, type: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white">
                    <option value="Mixed">Mixed</option>
                    <option value="Wet/Organic">Wet/Organic</option>
                    <option value="Dry/Recyclable">Dry/Recyclable</option>
                    <option value="E-Waste/Dry">E-Waste/Dry</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ESP32 Node</label>
                  <input type="text" required value={binDraft.esp32Id} onChange={(e) => setBinDraft((p) => ({ ...p, esp32Id: e.target.value }))} className="w-full px-2.5 py-2 text-sm rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Capacity (kg)</label>
                  <input type="number" min={100} max={2000} required value={binDraft.capacityKg} onChange={(e) => setBinDraft((p) => ({ ...p, capacityKg: e.target.value }))} className="w-full px-2.5 py-2 text-sm rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fill (%)</label>
                  <input type="number" min={0} max={100} required value={binDraft.fill} onChange={(e) => setBinDraft((p) => ({ ...p, fill: e.target.value }))} className="w-full px-2.5 py-2 text-sm rounded-xl border border-slate-200" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowBinModal(false)} className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700">Cancel</button>
                <button type="submit" style={gradientBtnStyle} className="px-4 py-2 rounded-xl text-sm font-semibold">Save Bin</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Truck Modal */}
      {showTruckModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">{editingTruckId ? `Edit Vehicle ${editingTruckId}` : 'Add Collection Vehicle'}</h3>
              <button type="button" onClick={() => setShowTruckModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveTruck} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Number</label>
                  <input type="text" required value={truckDraft.id} onChange={(e) => setTruckDraft((p) => ({ ...p, id: e.target.value }))} placeholder="e.g., KA-25-G-1099" className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Driver Name</label>
                  <input type="text" required value={truckDraft.driver} onChange={(e) => setTruckDraft((p) => ({ ...p, driver: e.target.value }))} placeholder="e.g., Ravi Patil" className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Zone</label>
                  <input type="text" required value={truckDraft.zone} onChange={(e) => setTruckDraft((p) => ({ ...p, zone: e.target.value }))} placeholder="e.g., Central & South" className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select value={truckDraft.status} onChange={(e) => setTruckDraft((p) => ({ ...p, status: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white">
                    <option value="Idle">Idle</option>
                    <option value="En Route">En Route</option>
                    <option value="Collecting">Collecting</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Capacity (kg)</label>
                  <input type="number" min={1000} max={10000} required value={truckDraft.capacityKg} onChange={(e) => setTruckDraft((p) => ({ ...p, capacityKg: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fuel (%)</label>
                  <input type="number" min={5} max={100} required value={truckDraft.fuel} onChange={(e) => setTruckDraft((p) => ({ ...p, fuel: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowTruckModal(false)} className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700">Cancel</button>
                <button type="submit" style={gradientBtnStyle} className="px-4 py-2 rounded-xl text-sm font-semibold">Save Vehicle</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Report Modal */}
      {showEditReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Edit Citizen Complaint ({editingRepId})</h3>
              <button type="button" onClick={() => setShowEditReportModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveReport} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ward / Locality</label>
                <input type="text" required value={repDraft.locality} onChange={(e) => setRepDraft((p) => ({ ...p, locality: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                  <select value={repDraft.priority} onChange={(e) => setRepDraft((p) => ({ ...p, priority: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white">
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select value={repDraft.status} onChange={(e) => setRepDraft((p) => ({ ...p, status: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white">
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea rows={3} required value={repDraft.desc} onChange={(e) => setRepDraft((p) => ({ ...p, desc: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowEditReportModal(false)} className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700">Cancel</button>
                <button type="submit" style={gradientBtnStyle} className="px-4 py-2 rounded-xl text-sm font-semibold">Update Complaint</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Admin Password Modal */}
      {showChangePasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Change Admin Credentials</h3>
                <p className="text-xs text-slate-500">Update your admin username or password (saved locally)</p>
              </div>
              <button type="button" onClick={() => setShowChangePasswordModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSavePassword} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Admin Username</label>
                <input
                  type="text"
                  required
                  value={passwordDraft.username}
                  onChange={(e) => setPasswordDraft((p) => ({ ...p, username: e.target.value }))}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={passwordDraft.currentPassword}
                  onChange={(e) => setPasswordDraft((p) => ({ ...p, currentPassword: e.target.value }))}
                  placeholder="Enter current password"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordDraft.newPassword}
                  onChange={(e) => setPasswordDraft((p) => ({ ...p, newPassword: e.target.value }))}
                  placeholder="At least 6 characters"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordDraft.confirmPassword}
                  onChange={(e) => setPasswordDraft((p) => ({ ...p, confirmPassword: e.target.value }))}
                  placeholder="Re-enter new password"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>
              {passwordError && (
                <p className="text-xs font-semibold" style={{ color: PALETTE.pinkDeep }}>{passwordError}</p>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <button type="button" onClick={() => setShowChangePasswordModal(false)} className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700">Cancel</button>
                <button type="submit" style={gradientBtnStyle} className="px-4 py-2 rounded-xl text-sm font-semibold">Save Credentials</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => {
          const bg =
            t.type === 'success'
              ? gradientBtnStyle
              : t.type === 'warning'
                ? { backgroundColor: PALETTE.lavender, color: '#fff' }
                : { backgroundColor: PALETTE.darkAlt, color: '#fff' };
          return (
            <div key={t.id} style={bg} className="pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium">
              {t.message}
            </div>
          );
        })}
      </div>
    </div>
  );
}
