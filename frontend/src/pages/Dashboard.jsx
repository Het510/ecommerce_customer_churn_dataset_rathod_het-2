import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Users, DollarSign, Activity, Globe } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import api from '../services/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement);

const StatCard = ({ title, value, icon: Icon, colorClass, gradient }) => (
  <div className="glass-card rounded-2xl p-6 group hover:-translate-y-1 transition-transform relative overflow-hidden">
    <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-5 transition-opacity`}></div>
    <div className="flex justify-between items-start mb-4 relative z-10">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClass}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
    <div className="relative z-10">
      <h3 className="text-3xl font-bold text-white mb-1">{value}</h3>
      <p className="text-sm font-medium text-slate-400">{title}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({ count: '-', avgLtv: '-', avgAge: '-', topCountry: '-' });
  const [countryData, setCountryData] = useState([]);
  const [churnData, setChurnData] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [countRes, avgLtvRes, avgAgeRes, topCountryRes, churnRes] = await Promise.all([
          api.get('/stats/customers/count'),
          api.get('/stats/customers/average-lifetime'),
          api.get('/stats/customers/average-age'),
          api.get('/stats/customers/country-count'),
          api.get('/analytics/customers/churn-analysis').catch(() => ({ data: [] }))
        ]);

        setStats({
          count: countRes.count.toLocaleString(),
          avgLtv: `$${Math.round(avgLtvRes.averageLifetimeValue).toLocaleString()}`,
          avgAge: Math.round(avgAgeRes.averageAge),
          topCountry: topCountryRes.data?.[0]?._id || '-'
        });

        setCountryData(topCountryRes.data || []);
        setChurnData(churnRes.data || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };
    fetchDashboardData();
  }, []);

  const barChartData = {
    labels: countryData.slice(0, 5).map(d => d._id),
    datasets: [
      {
        label: 'Customers',
        data: countryData.slice(0, 5).map(d => d.count),
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
        borderRadius: 6,
      }
    ]
  };

  const doughnutData = {
    labels: churnData.map(d => d._id === 'Churned' ? 'Churned' : 'Active'),
    datasets: [
      {
        data: churnData.map(d => d.count),
        backgroundColor: ['rgba(16, 185, 129, 0.8)', 'rgba(239, 68, 68, 0.8)'],
        borderWidth: 0,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
      x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
    }
  };

  return (
    <div>
      <Helmet><title>Overview | Analytics Portal</title></Helmet>
      
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">Dashboard Overview</h2>
        <p className="text-sm text-slate-400 mt-1">Real-time metrics and customer statistics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Customers" value={stats.count} icon={Users} colorClass="bg-indigo-500/15 text-indigo-400" gradient="from-indigo-500 to-purple-600" />
        <StatCard title="Avg Lifetime Value" value={stats.avgLtv} icon={DollarSign} colorClass="bg-emerald-500/15 text-emerald-400" gradient="from-emerald-500 to-teal-600" />
        <StatCard title="Average Age" value={stats.avgAge} icon={Activity} colorClass="bg-rose-500/15 text-rose-400" gradient="from-rose-500 to-pink-600" />
        <StatCard title="Top Country" value={stats.topCountry} icon={Globe} colorClass="bg-cyan-500/15 text-cyan-400" gradient="from-cyan-500 to-blue-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white">Customer Distribution</h3>
            <p className="text-xs text-slate-400">Top 5 countries based on total users</p>
          </div>
          <div className="h-64">
            {countryData.length > 0 && <Bar data={barChartData} options={chartOptions} />}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white">Churn Status</h3>
            <p className="text-xs text-slate-400">Active vs Churned Customers</p>
          </div>
          <div className="h-64 flex justify-center">
            {churnData.length > 0 && <Doughnut data={doughnutData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#f1f5f9' } } } }} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
