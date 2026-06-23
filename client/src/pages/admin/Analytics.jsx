import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, TrendingUp, PieChart as PieIcon, Download, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#6366F1', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444'];

export const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Date filter states
  const today = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 7);
  
  const [startDate, setStartDate] = useState(weekAgo.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);
  const [exporting, setExporting] = useState(false);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/analytics/dashboard?startDate=${startDate}&endDate=${endDate}`);
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (err) {
      toast.error('Failed to load analytics metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [startDate, endDate]);

  const handleExport = async () => {
    try {
      setExporting(true);
      const response = await api.get(`/analytics/export?startDate=${startDate}&endDate=${endDate}`);
      if (response.data.success) {
        const bookings = response.data.data;
        if (bookings.length === 0) {
          toast.error('No bookings found in this range to export.');
          return;
        }

        // CSV mapping
        const headers = ['Token Number', 'Client Name', 'Email', 'Phone', 'Service', 'Date', 'Time Slot', 'Status', 'Wait Time (mins)'];
        const csvRows = [
          headers.join(','),
          ...bookings.map(b => [
            b.tokenNumber,
            `"${b.userId?.name || ''}"`,
            b.userId?.email || '',
            b.userId?.phone || '',
            `"${b.serviceId?.name || ''}"`,
            new Date(b.date).toLocaleDateString(),
            b.timeSlot,
            b.status,
            b.estimatedWaitTime
          ].join(','))
        ];

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `queueless_export_${startDate}_to_${endDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Bookings exported to CSV successfully');
      }
    } catch (err) {
      toast.error('Failed to export CSV');
    } finally {
      setExporting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center min-h-[75vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Title & CSV Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Queue Analytics</h1>
          <p className="text-gray-400 mt-1">Review load parameters, average waiting metrics, and departmental shares.</p>
        </div>
        <Button
          onClick={handleExport}
          loading={exporting}
          className="flex items-center space-x-1.5 self-start sm:self-auto py-2.5 px-4"
        >
          <Download className="w-4 h-4" />
          <span>Export to CSV</span>
        </Button>
      </div>

      {/* Date Filters Row */}
      <div className="glass-card border border-white/5 p-4 rounded-xl mb-8 flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-400">
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-brand-primary" />
          <span>From:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-white text-xs focus:outline-none focus:border-brand-primary"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-brand-primary" />
          <span>To:</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-white text-xs focus:outline-none focus:border-brand-primary"
          />
        </div>
        {loading && <Spinner size="sm" className="ml-2" />}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Appointments per Day */}
        <div className="glass-card rounded-2xl border border-white/5 p-6 flex flex-col h-[380px]">
          <h3 className="text-sm font-bold text-white mb-6 flex items-center space-x-2">
            <BarChart3 className="w-4 h-4 text-brand-primary" />
            <span>Daily Ticket Load</span>
          </h3>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.appointmentsPerDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" />
                <YAxis stroke="rgba(255,255,255,0.3)" allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#1A1A2E', borderColor: 'rgba(255,255,255,0.1)' }}
                  labelStyle={{ color: '#E2E8F0', fontWeight: 'bold' }}
                />
                <Bar dataKey="count" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Average Wait Time Trend */}
        <div className="glass-card rounded-2xl border border-white/5 p-6 flex flex-col h-[380px]">
          <h3 className="text-sm font-bold text-white mb-6 flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-brand-secondary" />
            <span>Average Waiting Trend (mins)</span>
          </h3>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.avgWaitTimePerDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" />
                <YAxis stroke="rgba(255,255,255,0.3)" />
                <Tooltip
                  contentStyle={{ background: '#1A1A2E', borderColor: 'rgba(255,255,255,0.1)' }}
                  labelStyle={{ color: '#E2E8F0', fontWeight: 'bold' }}
                />
                <Line type="monotone" dataKey="avgWaitTime" stroke="#8B5CF6" strokeWidth={3} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Appointments by Service Category */}
        <div className="glass-card rounded-2xl border border-white/5 p-6 flex flex-col h-[380px] lg:col-span-2">
          <h3 className="text-sm font-bold text-white mb-6 flex items-center space-x-2">
            <PieIcon className="w-4 h-4 text-brand-accent" />
            <span>Share by Department Service</span>
          </h3>
          
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 items-center gap-6">
            {/* Pie Container */}
            <div className="w-full h-full min-h-[220px] text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.appointmentsByService || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="count"
                  >
                    {(data?.appointmentsByService || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1A1A2E', borderColor: 'rgba(255,255,255,0.1)' }}
                    itemStyle={{ color: '#E2E8F0' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legends List */}
            <div className="space-y-3.5">
              {(data?.appointmentsByService || []).map((entry, idx) => (
                <div key={idx} className="flex items-center space-x-3 text-sm text-gray-300">
                  <div
                    className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  <div className="flex-1 flex justify-between">
                    <span className="font-semibold">{entry.name}</span>
                    <span className="text-gray-500 font-bold">{entry.count} booking(s)</span>
                  </div>
                </div>
              ))}
              {(data?.appointmentsByService || []).length === 0 && (
                <p className="text-gray-500 text-center text-sm py-4">No service data available for the selected dates.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
