import React, { useState, useEffect } from 'react';
import { 
  Droplet, 
  Activity, 
  Wifi, 
  Server, 
  Sun, 
  Moon, 
  AlertTriangle, 
  CheckCircle,
  Zap,
  TrendingUp,
  Clock,
  Settings,
  ShieldCheck,
  CloudRain,
  Flame,
  RotateCcw,
  DollarSign,
  TrendingDown,
  RefreshCw,
  Cpu
} from 'lucide-react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

const SmartSettlingDashboard = () => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeTab, setActiveTab] = useState('ph-trend'); 
  const [isRetraining, setIsRetraining] = useState(false);
  
  const [logs, setLogs] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [currentMetrics, setCurrentMetrics] = useState({
    phInlet: 0,
    waterLevel: 0,
    pondArea: 1200,
    waterVolume: 0,
    residenceTime: 45,
    phOutlet: 0,
    targetPh: 7.0,
    aiDosage: 0,
    loraSignal: -85,
    aiAccuracy: 0,
    totalSavings: 0,
    statusMessage: 'Menunggu masukan telemetri dari sensor...'
  });

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/dashboard');
        if (response.ok) {
          const data = await response.json();
          setLogs(data.terminal_logs || []);
          setHistoricalData(data.historical_data || []);
          
          if (data.current_state) {
            setCurrentMetrics(prev => ({
              ...prev,
              ...data.current_state,
              totalSavings: data.metrics.total_savings_idr
            }));
          }
        }
      } catch (error) {
        console.error("Menunggu API Backend berjalan...");
      }
    };

    fetchDashboardData();
    // Tarik data riil dari backend setiap 3 detik
    const interval = setInterval(fetchDashboardData, 3000);
    return () => clearInterval(interval);
  }, []);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const triggerSimulation = async (type) => {
    try {
      await fetch('http://localhost:8000/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      
      if (type === 'reset') {
        setIsRetraining(true);
        setTimeout(() => setIsRetraining(false), 1200);
      }
    } catch (error) {
      console.error("Gagal mengeksekusi perintah ke API:", error);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {}
      <header className={`sticky top-0 z-20 px-6 py-4 flex justify-between items-center border-b ${isDarkMode ? 'bg-slate-950/90 border-slate-900' : 'bg-white/90 border-slate-200'} backdrop-blur-md`}>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 rounded-2xl shadow-lg shadow-blue-500/20 relative overflow-hidden group">
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            <Droplet className="w-6 h-6 text-white animate-pulse relative z-10" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-400 bg-clip-text text-transparent">SmartSettling</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">LIVE TELEMETRY</span>
            </div>
            <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} font-medium`}>PT Kideco Jaya Agung • Kontrol Presisi & Efisiensi Bahan Kimia</p>
          </div>
        </div>
        
        {/* Real-time Status Indicators & Theme */}
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex flex-col text-right border-r pr-6 border-slate-800">
            <span className="text-sm font-semibold">{currentTime.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <span className={`text-xs font-mono font-bold tracking-widest ${isDarkMode ? 'text-cyan-400' : 'text-blue-600'}`}>{currentTime.toLocaleTimeString('id-ID')} WITA</span>
          </div>
          <button 
            onClick={toggleTheme} 
            className={`p-3 rounded-2xl transition-all duration-300 border ${isDarkMode ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-amber-400 hover:scale-105' : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700 hover:scale-105'} shadow-sm`}
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {}
      <main className="p-6 max-w-7xl mx-auto space-y-6">

        {/* CONTROLLER BAR & SIMULATOR */}
        <div className={`p-5 rounded-3xl border flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${isDarkMode ? 'bg-gradient-to-r from-slate-900 to-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-xl`}>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400">
              <Zap className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Simulator Anomali Lapangan</p>
              </div>
              <p className={`text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'} mt-0.5`}>{currentMetrics.statusMessage}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => triggerSimulation('rain')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600/10 text-blue-400 border border-blue-500/30 hover:bg-blue-600 hover:text-white hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300"
            >
              <CloudRain className="w-4 h-4" /> Simulasi Hujan Lebat
            </button>
            <button 
              onClick={() => triggerSimulation('acid_drop')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-600/10 text-rose-400 border border-rose-500/30 hover:bg-rose-600 hover:text-white hover:shadow-lg hover:shadow-rose-500/20 transition-all duration-300"
            >
              <Flame className="w-4 h-4" /> Simulasi Asam Ekstrem
            </button>
            <button 
              onClick={() => triggerSimulation('reset')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-700/10 text-slate-400 border border-slate-600/30 hover:bg-slate-600 hover:text-white transition-all duration-300"
            >
              <RotateCcw className="w-4 h-4" /> Reset Operasional
            </button>
          </div>
        </div>
        
        {}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: Sisi Hulu - pH Inlet */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 hover:shadow-xl ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-bl-full group-hover:scale-125 transition-transform duration-500"></div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Hulu (Sensor 1)</p>
                <h3 className="text-base font-bold tracking-tight">pH Air Masuk</h3>
              </div>
              <div className="p-2.5 bg-rose-500/10 rounded-xl text-rose-500">
                <Activity className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black text-rose-500 tracking-tight">{currentMetrics.phInlet}</span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">Asam</span>
            </div>
            <p className={`mt-4 text-xs flex items-center gap-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <AlertTriangle className="w-4 h-4 text-amber-500 animate-pulse" /> Butuh Reaksi Kapur Lebih Tinggi
            </p>
          </div>

          {/* Card 2: Sisi Hulu - Volume */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 hover:shadow-xl ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-bl-full group-hover:scale-125 transition-transform duration-500"></div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Hulu (Sensor 2)</p>
                <h3 className="text-base font-bold tracking-tight">Volume Air Aktif</h3>
              </div>
              <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-500">
                <Droplet className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black text-blue-500 tracking-tight">{currentMetrics.waterVolume.toLocaleString('id-ID')}</span>
              <span className="text-sm font-bold text-blue-400">m³</span>
            </div>
            <p className={`mt-4 text-xs flex items-center gap-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <Settings className="w-4 h-4 text-slate-400" /> Tinggi Air Dinamis: {currentMetrics.waterLevel}m
            </p>
          </div>

          {/* Card 3: Sisi Hilir - pH Outlet */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 hover:shadow-xl ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-bl-full group-hover:scale-125 transition-transform duration-500"></div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Hilir (Sensor 3)</p>
                <h3 className="text-base font-bold tracking-tight">pH Air Keluar</h3>
              </div>
              <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-500">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black text-emerald-500 tracking-tight">{currentMetrics.phOutlet}</span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Netral</span>
            </div>
            <p className={`mt-4 text-xs flex items-center gap-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> Kualitas Air Aman Di-discharged
            </p>
          </div>

          {/* Card 4: Otak AI - Dosis Kapur */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 hover:shadow-xl bg-gradient-to-br ${isDarkMode ? 'from-slate-900 via-indigo-950/20 to-slate-900 border-indigo-500/20' : 'from-indigo-50/50 via-white to-indigo-50/30 border-indigo-200'} relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-bl-full group-hover:scale-125 transition-transform duration-500"></div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>Otak AI (Decision)</p>
                <h3 className="text-base font-bold tracking-tight">Dosis Kapur Rekomendasi</h3>
              </div>
              <div className="p-2.5 bg-indigo-500/20 rounded-xl text-indigo-400">
                {isRetraining ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Cpu className="w-5 h-5" />}
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black text-indigo-500 tracking-tight">{currentMetrics.aiDosage}</span>
              <span className="text-sm font-bold text-indigo-400">Kg</span>
            </div>
            <p className={`mt-4 text-xs flex items-center gap-1.5 ${isDarkMode ? 'text-indigo-300' : 'text-indigo-600'}`}>
              <Clock className="w-4 h-4 text-indigo-400 animate-spin" style={{ animationDuration: '4s' }} /> Waktu Reaksi (HRT): {currentMetrics.residenceTime} Menit
            </p>
          </div>

        </div>

        {}
        {/* CHARTS SECTION */}
        <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-lg`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                Visualisasi Analitik SmartSettling
              </h2>
              <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Data telemetri real-time yang dianalisis secara kontinu oleh Random Forest Regressor</p>
            </div>
            
            {/* Tab Controls */}
            <div className={`p-1 rounded-xl flex border ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
              <button
                onClick={() => setActiveTab('ph-trend')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300 ${
                  activeTab === 'ph-trend' 
                    ? (isDarkMode ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-white text-indigo-600 shadow-sm')
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Tren pH (Hulu vs Hilir)
              </button>
              <button
                onClick={() => setActiveTab('dosage-analysis')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300 ${
                  activeTab === 'dosage-analysis' 
                    ? (isDarkMode ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-white text-indigo-600 shadow-sm')
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Analisis Dosis & Akurasi AI
              </button>
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {activeTab === 'ph-trend' ? (
                <AreaChart data={historicalData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPhInlet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPhOutlet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#1e293b' : '#e2e8f0'} />
                  <XAxis dataKey="time" stroke={isDarkMode ? '#94a3b8' : '#64748b'} fontSize={11} tickLine={false} />
                  <YAxis stroke={isDarkMode ? '#94a3b8' : '#64748b'} domain={[0, 10]} fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDarkMode ? '#0f172a' : '#ffffff', 
                      borderColor: isDarkMode ? '#1e293b' : '#cbd5e1',
                      borderRadius: '16px',
                      color: isDarkMode ? '#f1f5f9' : '#1e293b',
                      fontSize: '12px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                    }} 
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  
                  <ReferenceLine y={6.0} stroke="#eab308" strokeDasharray="4 4" label={{ value: 'Ambang Batas Minimum (pH 6)', fill: '#eab308', fontSize: 10, position: 'top' }} />
                  <ReferenceLine y={9.0} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'Ambang Batas Maksimum (pH 9)', fill: '#ef4444', fontSize: 10, position: 'bottom' }} />

                  <Area type="monotone" name="pH Hulu (Air Masuk)" dataKey="phInlet" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorPhInlet)" />
                  <Area type="monotone" name="pH Hilir (Hasil Netralisasi)" dataKey="phOutlet" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorPhOutlet)" />
                </AreaChart>
              ) : (
                <BarChart data={historicalData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#1e293b' : '#e2e8f0'} />
                  <XAxis dataKey="time" stroke={isDarkMode ? '#94a3b8' : '#64748b'} fontSize={11} tickLine={false} />
                  <YAxis yAxisId="left" stroke={isDarkMode ? '#a5b4fc' : '#4f46e5'} label={{ value: 'Kapur (Kg)', angle: -90, position: 'insideLeft', fill: isDarkMode ? '#818cf8' : '#4f46e5', style: {fontSize: 10} }} fontSize={11} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" stroke={isDarkMode ? '#34d399' : '#059669'} label={{ value: 'Akurasi Model (%)', angle: 90, position: 'insideRight', fill: isDarkMode ? '#34d399' : '#059669', style: {fontSize: 10} }} domain={[95, 100]} fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDarkMode ? '#0f172a' : '#ffffff', 
                      borderColor: isDarkMode ? '#1e293b' : '#cbd5e1',
                      borderRadius: '16px',
                      color: isDarkMode ? '#f1f5f9' : '#1e293b',
                      fontSize: '12px'
                    }} 
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  <Bar yAxisId="left" name="Dosis Kapur (Kg)" dataKey="dosage" fill="#6366f1" radius={[8, 8, 0, 0]} maxBarSize={40} />
                  <Line yAxisId="right" name="Akurasi Algoritma (%)" type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {}
        {/* MIDDLE GRID SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LoRaWAN Telemetry */}
          <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} shadow-sm flex flex-col justify-between`}>
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Wifi className="w-5 h-5 text-blue-500" />
                  Jaringan LoRaWAN
                </h2>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span>Kekuatan Sinyal Gateway</span>
                    <span className="text-emerald-400">Sangat Kuat ({currentMetrics.loraSignal} dBm)</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div className="bg-gradient-to-r from-blue-500 to-emerald-400 h-2 rounded-full" style={{ width: '88%' }}></div>
                  </div>
                </div>
                <div className="text-xs space-y-2.5 font-medium">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Node Gateway ID:</span>
                    <span className="font-mono font-bold">KDE-NODE-KPL01</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Spreading Factor:</span>
                    <span className="font-mono text-cyan-400">SF7 (Koneksi Cepat)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Peta Frekuensi:</span>
                    <span className="font-mono">AS923 (Frekuensi Legal)</span>
                  </div>
                </div>
              </div>
            </div>
            <div className={`mt-4 p-3 rounded-2xl text-xs font-semibold ${isDarkMode ? 'bg-slate-950/60 text-slate-300' : 'bg-slate-50 text-slate-600'}`}>
              Stabil menembus kontur topografi curam Kideco tanpa bergantung sinyal seluler 4G.
            </div>
          </div>

          {/* AI Self-Learning Brain */}
          <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} shadow-sm flex flex-col justify-between`}>
            <div>
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-indigo-500 animate-spin" style={{ animationDuration: '8s' }} />
                Otak AI (Self-Learning)
              </h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-bold font-mono">
                    Random Forest Regressor
                  </div>
                  <span className="text-xs text-slate-400 font-medium">Model Dinamis Kurva-S</span>
                </div>
                <div className="text-xs space-y-2.5 font-medium">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Mean Squared Error (MSE):</span>
                    <span className="font-mono font-bold text-emerald-400">0.018 (Presisi Tinggi)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Variabel Pembelajaran:</span>
                    <span className="font-mono">[pH, Volume Air, HRT]</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status Retraining:</span>
                    <span className="font-mono text-indigo-400">Auto-Optimizing Aktif</span>
                  </div>
                </div>
              </div>
            </div>
            <div className={`mt-4 p-3 rounded-2xl text-xs font-semibold ${isDarkMode ? 'bg-indigo-950/20 text-indigo-300 border border-indigo-900/20' : 'bg-indigo-50 text-indigo-800'}`}>
              Algoritma otomatis mengevaluasi bias hasil reaksi kapur untuk memoles bobot presisi.
            </div>
          </div>

          {}
          {/* Lime Dosing Cost Savings Tracker (Replaces SPARING) */}
          <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} shadow-sm flex flex-col justify-between`}>
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-500" />
                  Kalkulator Hemat Bahan & Biaya
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">AKTIF</span>
              </div>
              <div className="space-y-4">
                <p className="text-xs text-slate-400 font-medium">
                  Mencegah pemborosan kapur tohor akibat sistem manual yang cenderung *over-dosing* karena sensitivitas Kurva-S.
                </p>
                <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
                  <span className="text-xs font-bold text-slate-400 block uppercase tracking-wider">Estimasi Penghematan Biaya</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-black text-emerald-400">Rp {currentMetrics.totalSavings.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className={`mt-4 p-3 rounded-2xl text-xs font-semibold ${isDarkMode ? 'bg-slate-950/60 text-slate-300' : 'bg-slate-50 text-slate-600'}`}>
              Menekan over-dosing hingga 35-40% sekaligus menghemat anggaran pengadaan operasional tambang.
            </div>
          </div>

        </div>

        {}
        {/* ACTION LOG & LIVE FEED */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Dynamic Feed / Log Terminal */}
          <div className={`p-6 rounded-3xl border lg:col-span-1 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} shadow-sm flex flex-col`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold">Log Terminal Sistem</h3>
              <span className="text-xs text-slate-400 animate-pulse flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-cyan-500"></span> Live Monitoring
              </span>
            </div>
            <div className="flex-1 space-y-3 max-h-64 overflow-y-auto pr-1">
              {}
              {logs.length === 0 ? (
                 <div className="text-center text-xs text-slate-500 py-8 italic">Data log terminal kosong. Menunggu data sensor...</div>
              ) : (
                logs.map(log => (
                  <div key={log.id} className={`p-3 rounded-2xl text-xs font-mono border ${
                    log.type === 'danger' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
                    log.type === 'warn' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                    log.type === 'info' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                    'bg-slate-800/40 border-slate-800 text-slate-300'
                  }`}>
                    <div className="flex justify-between font-bold mb-1">
                      <span>{log.type.toUpperCase()}</span>
                      <span>{log.time}</span>
                    </div>
                    <p>{log.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Operational Log Table */}
          <div className={`p-6 rounded-3xl border lg:col-span-2 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
            <h3 className="text-base font-bold mb-4">Daftar Instruksi Penaburan Kapur Aktual</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className={`text-xs uppercase bg-opacity-50 ${isDarkMode ? 'bg-slate-950 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                  <tr>
                    <th className="px-6 py-3.5 rounded-l-2xl">Waktu</th>
                    <th className="px-6 py-3.5">pH Awal</th>
                    <th className="px-6 py-3.5">Volume Air (m³)</th>
                    <th className="px-6 py-3.5">Rekomendasi Kapur</th>
                    <th className="px-6 py-3.5">pH Akhir Aktual</th>
                    <th className="px-6 py-3.5 rounded-r-2xl">Status Validasi</th>
                  </tr>
                </thead>
                <tbody>
                  {}
                  {historicalData.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-10 text-center text-slate-500 text-xs font-medium">
                        Belum ada riwayat telemetri. Dashboard akan terupdate otomatis saat ada transmisi.
                      </td>
                    </tr>
                  ) : (
                    historicalData.slice().reverse().map((record, index) => (
                      <tr key={index} className={`border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-200'} ${index === 0 ? 'font-semibold' : 'text-slate-400'}`}>
                        <td className="px-6 py-4">{record.time}</td>
                        <td className={`px-6 py-4 ${index === 0 ? 'text-rose-500 font-extrabold' : 'text-rose-400'}`}>{record.phInlet}</td>
                        <td className="px-6 py-4">{record.volume.toLocaleString('id-ID')}</td>
                        <td className={`px-6 py-4 ${index === 0 ? 'text-indigo-500 font-extrabold' : 'text-indigo-400'}`}>{record.dosage} Kg</td>
                        <td className={`px-6 py-4 ${index === 0 ? 'text-emerald-500 font-bold' : 'text-emerald-500'}`}>{record.phOutlet || 'Menunggu HRT'}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${
                            (record.status || '').includes('Selesai') ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                            'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                          }`}>
                            {record.status || 'Mereaksi'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
};

export default SmartSettlingDashboard;