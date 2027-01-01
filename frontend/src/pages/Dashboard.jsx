import Insights from './Insights';
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { DashboardCharts } from '../components/charts/DashboardCharts';
import Filters from '../components/Filters';
import api from '../api/axios';
import { AlertCircle, Loader2, DollarSign, Users, ShoppingCart, TrendingUp } from 'lucide-react';

const Dashboard = () => {
    const [data, setData] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState({ category: '', status: '', startDate: '', endDate: '' });
    const activeTab = filters.status || 'Overview';
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError('');
            try {
                const response = await api.get('/data', { params: { ...filters, status: activeTab === 'Overview' ? filters.status : activeTab } });
                setData(response.data.data);

                const totals = response.data.summary;
                setSummary({...totals, totalOrders: totals.totalSales});
            } catch (err) {
                if (err.response?.status === 401) {
                    setError('Session expired. Please log in again.');
                } else {
                    setError('Failed to fetch dashboard data. Make sure backend is running.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [filters, activeTab]);

    const KpiCard = ({ title, value, customClass = "bg-white dark:bg-[#181c25] text-[#1f2937] dark:text-gray-100", valueClass = "text-[#1f2937] dark:text-white", subtitleClass = "text-gray-500 dark:text-gray-400", growthRow }) => (
        <div className={`p-6 rounded-2xl shadow-soft flex flex-col justify-between h-36 border border-gray-100/50 dark:border-gray-800/50 relative overflow-hidden transition-smooth hover:-translate-y-1 ${customClass}`}>
            <div className="flex justify-between items-start z-10">
                <h3 className={`text-4xl font-bold tracking-tight ${valueClass}`}>
                    {value}
                </h3>
            </div>

            <div className={`flex flex-col mt-auto z-10`}>
                <div className="flex justify-between items-end w-full">
                    <div>
                        <p className={`text-xs font-semibold uppercase tracking-wider mb-0.5 opacity-90 ${valueClass}`}>{title}</p>
                        <p className={`text-[10px] sm:text-xs font-medium ${subtitleClass}`}>{growthRow}</p>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="h-screen bg-gray-50 dark:bg-[#0f1115] flex overflow-hidden transition-colors duration-300">
            {/* Sidebar */}
            <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
                {/* Top Navbar */}
                <Navbar filters={filters} setFilters={setFilters} toggleSidebar={() => setIsSidebarOpen(true)} />

                {/* Dashboard Content */}
                <main className="flex-1 p-6 md:p-10 overflow-y-auto">
                    <div className="max-w-[1500px] mx-auto space-y-8">
                        {/* Header */}
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
                            <div>
                                <h1 className="text-xl md:text-2xl font-bold text-[#1f2937] dark:text-white tracking-tight">
                                    Analytics Overview
                                </h1>
                                <div className="flex gap-4 mt-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                                    {['Overview', 'Completed', 'Pending', 'Cancelled'].map((tab) => (
                                        <span
                                            key={tab}
                                            onClick={() => setFilters({ ...filters, status: tab === 'Overview' ? '' : tab })}
                                            className={`cursor-pointer transition-colors pb-1 ${activeTab === tab ? 'text-black dark:text-white border-b-2 border-black dark:border-white' : 'hover:text-black dark:hover:text-white'}`}
                                        >
                                            {tab}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <Filters filters={filters} setFilters={setFilters} />

                        {error && (
                            <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-start text-red-600 shadow-sm">
                                <AlertCircle className="mr-3 mt-0.5 flex-shrink-0" size={20} />
                                <p className="text-sm font-medium">{error}</p>
                            </div>
                        )}

                        {loading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="bg-gray-100 dark:bg-gray-800 p-6 rounded-2xl shadow-soft h-36 skeleton" />
                                ))}
                            </div>
                        ) : !error && summary && (
                            <>
                                {/* 4 distinctly colored KPI Cards matching the screenshot */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                                    <KpiCard
                                        title="Total Revenue"
                                        value={`$${summary.totalRevenue.toLocaleString('en-US')}`}
                                        growthRow="Selected period"
                                        customClass="bg-white dark:bg-[#181c25] border-gray-100 dark:border-gray-800 bg-opacity-70"
                                    />
                                    <KpiCard
                                        title="Customers"
                                        value={`${summary.totalCustomers.toLocaleString()}`}
                                        growthRow="Selected period"
                                        customClass="bg-[#f09a59] border-none shadow-md"
                                        valueClass="text-white"
                                        subtitleClass="text-white opacity-90"
                                    />
                                    <KpiCard
                                        title="Total Sales"
                                        value={summary.totalOrders}
                                        growthRow="Selected period"
                                        customClass="bg-[#8ecacc] border-none shadow-md"
                                        valueClass="text-white"
                                        subtitleClass="text-white opacity-90"
                                    />
                                    <KpiCard
                                        title="Total Profit"
                                        value={'$' + Math.round(summary.totalProfit).toLocaleString('en-US')}
                                        growthRow="Selected period"
                                        customClass="bg-white dark:bg-[#181c25] border-gray-100 dark:border-gray-800"
                                        valueClass="text-[#1f2937] dark:text-white text-2xl"
                                        subtitleClass="text-gray-400 dark:text-gray-500"
                                    />
                                </div>

                                <Insights data={data} />
                                {/* Charts Grid */}
                                <div className="space-y-6">
                                    <DashboardCharts data={data} />
                                </div>
                            </>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
