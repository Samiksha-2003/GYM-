import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, FunnelChart, Funnel, LabelList
} from 'recharts';
import {
  FaUsers, FaRupeeSign, FaChartLine, FaUserCheck,
  FaDownload, FaFilter, FaCalendarAlt, FaSun, FaMoon
} from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';

// --- MOCK DATA (In a real app, this comes from /api/reports) ---
const revenueData = [
  { month: 'Jan', Basic: 4000, Pro: 2400, Premium: 2400 },
  { month: 'Feb', Basic: 3000, Pro: 1398, Premium: 2210 },
  { month: 'Mar', Basic: 2000, Pro: 9800, Premium: 2290 },
  { month: 'Apr', Basic: 2780, Pro: 3908, Premium: 2000 },
  { month: 'May', Basic: 1890, Pro: 4800, Premium: 2181 },
];

const conversionData = [
  { value: 200, name: 'Inquiries', fill: '#8884d8' },
  { value: 120, name: 'Follow-ups', fill: '#83a6ed' },
  { value: 60, name: 'Joined', fill: '#8dd1e1' },
];

const sourceData = [
  { name: 'Instagram', value: 400 },
  { name: 'Website', value: 300 },
  { name: 'Ads', value: 300 },
  { name: 'Walk-in', value: 200 },
];


const CustomTooltip = ({ active, payload, theme }) => {
  if (active && payload && payload.length) {
    return (
      <div className={`${theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-gray-200 text-gray-900'} border px-3 py-2 rounded-lg shadow-xl`}>
        <p className="text-[10px] font-black uppercase tracking-widest">
          {`${payload[0].name} : ${payload[0].value}`}
        </p>
      </div>
    );
  }
  return null;
};

const COLORS = ['#E50914', '#00C49F', '#FFBB28', '#FF8042'];

const AdminReports = () => {
  const [dateRange, setDateRange] = useState('Monthly');
  const { theme, toggleTheme } = useTheme();

  const renderCustomLegend = (props) => {
    const { payload } = props;
    const total = sourceData.reduce((sum, entry) => sum + entry.value, 0);

    return (
      <ul className="flex flex-col gap-2 ml-4">
        {payload.map((entry, index) => {
          const percentage = ((entry.payload.value / total) * 100).toFixed(0);
          return (
            <li key={`item-${index}`} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></div>
              <span className={`${theme === 'dark' ? 'text-zinc-400' : 'text-gray-500'} text-[11px] font-bold uppercase tracking-wider`}>
                {entry.value} <span className={`${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>({percentage}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="p-8 bg-gray-50 dark:bg-black min-h-screen text-gray-900 dark:text-white transition-colors duration-300 space-y-8">

      {/* HEADER & GLOBAL FILTERS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter">Analytics & Reports</h1>
          <p className="text-gray-500 dark:text-zinc-500 text-sm font-bold">Real-time gym performance tracking</p>
        </div>
        <div className="flex gap-3">
          {/* THEME TOGGLE ADDED */}
          <button
            onClick={toggleTheme}
            className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-2 rounded-xl text-gray-900 dark:text-white hover:text-red-600 transition shadow-sm"
          >
            {theme === 'dark' ? <FaSun /> : <FaMoon />}
          </button>

          <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2 flex items-center gap-2 shadow-sm">
            <FaCalendarAlt className="text-red-600" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-transparent text-xs font-bold outline-none cursor-pointer text-gray-700 dark:text-white"
            >
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
            </select>
          </div>
          <button className="bg-red-600 hover:bg-black hover:text-white text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-red-600/20">
            <FaDownload /> Export PDF
          </button>
        </div>
      </div>

      {/* 1. KPI OVERVIEW CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Members', val: '1,240', change: '+12%', icon: <FaUsers />, color: 'text-blue-500' },
          { label: 'Monthly Revenue', val: '₹4.2L', change: '+8%', icon: <FaRupeeSign />, color: 'text-green-500' },
          { label: 'Conversion Rate', val: '30%', change: '+2%', icon: <FaChartLine />, color: 'text-red-500' },
          { label: 'Active Sessions', val: '85', change: '-5%', icon: <FaUserCheck />, color: 'text-purple-500' },
        ].map((kpi, i) => (
          <div key={i} className="bg-white dark:bg-zinc-900 p-6 rounded-[2rem] border border-gray-200 dark:border-zinc-800 flex justify-between items-center group hover:border-red-600 transition shadow-lg dark:shadow-none">
            <div>
              <p className="text-gray-400 dark:text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">{kpi.label}</p>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white">{kpi.val}</h3>
              <span className={`text-[10px] font-bold ${kpi.change.startsWith('+') ? 'text-green-600' : 'text-red-500'}`}>
                {kpi.change} vs last month
              </span>
            </div>
            <div className={`text-2xl p-4 bg-gray-50 dark:bg-black rounded-2xl ${kpi.color}`}>{kpi.icon}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

        {/* 2. REVENUE STACKED BAR CHART */}
        <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-gray-200 dark:border-zinc-800 shadow-xl dark:shadow-none">
          <h3 className="text-lg font-black uppercase mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
            <span className="w-1 h-6 bg-red-600 rounded-full"></span> Financial Health
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#333' : '#eee'} vertical={false} />
                <XAxis dataKey="month" stroke={theme === 'dark' ? '#666' : '#999'} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={theme === 'dark' ? '#666' : '#999'} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip theme={theme} />} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="Basic" stackId="a" fill="#E50914" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Pro" stackId="a" fill={theme === 'dark' ? '#333' : '#cbd5e1'} />
                <Bar dataKey="Premium" stackId="a" fill={theme === 'dark' ? '#666' : '#94a3b8'} radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. CONVERSION FUNNEL CHART */}
        <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-gray-200 dark:border-zinc-800 shadow-xl dark:shadow-none">
          <h3 className="text-lg font-black uppercase mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
            <span className="w-1 h-6 bg-red-600 rounded-full"></span> Lead Conversion Funnel
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <FunnelChart>
                <Tooltip content={<CustomTooltip theme={theme} />} />
                <Funnel dataKey="value" data={conversionData} isAnimationActive>
                  <LabelList position="right" fill={theme === 'dark' ? '#fff' : '#000'} stroke="none" dataKey="name" fontSize={12} />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. SOURCE DONUT CHART */}
        <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-gray-200 dark:border-zinc-800 shadow-xl dark:shadow-none">
          <h3 className="text-lg font-black uppercase mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
            <span className="w-1 h-6 bg-red-600 rounded-full"></span> Lead Sources
          </h3>
          <div className="h-[300px] flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="40%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {sourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip theme={theme} />} cursor={{ fill: 'transparent' }} />
                <Legend content={renderCustomLegend} layout="vertical" align="right" verticalAlign="middle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. RETENTION AREA CHART */}
        <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-gray-200 dark:border-zinc-800 shadow-xl dark:shadow-none">
          <h3 className="text-lg font-black uppercase mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
            <span className="w-1 h-6 bg-red-600 rounded-full"></span> User Activity Trends
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E50914" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#E50914" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke={theme === 'dark' ? '#666' : '#999'} hide />
                <Tooltip content={<CustomTooltip theme={theme} />} />
                <Area type="monotone" dataKey="Basic" stroke="#E50914" fillOpacity={1} fill="url(#colorVal)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminReports;