import React, { useState } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import { Download, Calendar, TrendingUp, Users, ShoppingBag, Clock, History, CalendarDays } from 'lucide-react';
import { useSupabaseData } from '../hooks/useSupabaseData';
import { motion, AnimatePresence } from 'framer-motion';

const COLORS = ['#bc13fe', '#00f2ff', '#10b981', '#f59e0b', '#ef4444'];

const Analytics = () => {
    const { data: orders } = useSupabaseData('orders');
    const [activeTab, setActiveTab] = useState('bugun'); // 'bugun' or 'tarix'

    // Parse all completed orders
    const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'archived' || o.status === 'history');

    // Grouping by date
    const dailyStats = {};
    completedOrders.forEach(o => {
        const d = new Date(o.created_at || o.timestamp);
        // Using local ISO-like string for sorting (YYYY-MM-DD)
        const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        
        if (!dailyStats[dateKey]) {
            dailyStats[dateKey] = {
                date: dateKey,
                dateObj: d,
                revenue: 0,
                orderCount: 0,
                items: []
            };
        }
        dailyStats[dateKey].revenue += (o.total || 0);
        dailyStats[dateKey].orderCount += 1;
        if (Array.isArray(o.items)) {
            dailyStats[dateKey].items.push(...o.items);
        }
    });

    const allDates = Object.values(dailyStats).sort((a,b) => b.dateObj - a.dateObj); // Descending

    const todayObj = new Date();
    const todayKey = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;
    const todayStats = dailyStats[todayKey] || { revenue: 0, orderCount: 0, items: [] };

    // Hourly distribution for Today
    const todayOrders = completedOrders.filter(o => {
        const d = new Date(o.created_at || o.timestamp);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` === todayKey;
    });

    const hourlyMap = {};
    todayOrders.forEach(o => {
        const hour = new Date(o.created_at || o.timestamp).getHours();
        const hrStr = `${String(hour).padStart(2, '0')}:00`;
        if(!hourlyMap[hrStr]) hourlyMap[hrStr] = 0;
        hourlyMap[hrStr] += (o.total || 0);
    });

    const hourlyData = Object.keys(hourlyMap).sort().map(k => ({
        name: k,
        revenue: hourlyMap[k]
    }));

    // Category calculation for pie chart (Today)
    const categoryMap = {};
    todayStats.items.forEach(item => {
        const cat = item.category || 'Boshqa';
        if (!categoryMap[cat]) categoryMap[cat] = 0;
        categoryMap[cat] += (item.price * item.quantity);
    });

    const categoryData = Object.keys(categoryMap).map(cat => ({
        name: cat,
        value: categoryMap[cat]
    }));

    const avgOrder = todayStats.orderCount > 0 ? (todayStats.revenue / todayStats.orderCount) : 0;

    const exportData = () => {
        alert("Hisobot yuklanmoqda...");
    };

    return (
        <div className="analytics-page animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', color: 'white' }}>KENGAYTIRILGAN ANALITIKA</h1>
                    <p style={{ color: 'var(--text-dim)' }}>Biznesingiz samaradorligini tahlil qilish va tarix.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div className="glass-card" style={{ padding: '5px', display: 'flex', gap: '5px', borderRadius: '16px' }}>
                        <button
                            onClick={() => setActiveTab('bugun')}
                            style={{
                                padding: '10px 20px', borderRadius: '12px', border: 'none', fontWeight: '700', cursor: 'pointer', transition: '0.3s',
                                background: activeTab === 'bugun' ? 'var(--primary)' : 'transparent',
                                color: activeTab === 'bugun' ? 'var(--accent)' : 'var(--text-dim)',
                                display: 'flex', alignItems: 'center', gap: '8px'
                            }}
                        >
                            <TrendingUp size={18} /> Bugun
                        </button>
                        <button
                            onClick={() => setActiveTab('tarix')}
                            style={{
                                padding: '10px 20px', borderRadius: '12px', border: 'none', fontWeight: '700', cursor: 'pointer', transition: '0.3s',
                                background: activeTab === 'tarix' ? 'var(--primary)' : 'transparent',
                                color: activeTab === 'tarix' ? 'var(--accent)' : 'var(--text-dim)',
                                display: 'flex', alignItems: 'center', gap: '8px'
                            }}
                        >
                            <History size={18} /> Tarix (Kunlik)
                        </button>
                    </div>
                    <button onClick={exportData} className="neon-btn" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Download size={18} />
                        <span>Yuklash</span>
                    </button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'bugun' ? (
                    <motion.div key="bugun" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
                            <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '4px' }}>Bugungi jami tushum</p>
                                <h2 style={{ fontSize: '1.8rem', color: 'var(--primary)' }}>{todayStats.revenue.toLocaleString()} s'om</h2>
                            </div>
                            <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '4px' }}>Bugungi buyurtmalar</p>
                                <h2 style={{ fontSize: '1.8rem', color: 'var(--accent)' }}>{todayStats.orderCount} ta</h2>
                            </div>
                            <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--success)' }}>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '4px' }}>O'rtacha chek</p>
                                <h2 style={{ fontSize: '1.8rem', color: 'var(--success)' }}>{Math.floor(avgOrder).toLocaleString()} so'm</h2>
                            </div>
                            <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--warning)' }}>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '4px' }}>Sotilgan mahsulotlar</p>
                                <h2 style={{ fontSize: '1.8rem', color: 'var(--warning)' }}>{todayStats.items.reduce((s,i) => s + (i.quantity || 1), 0)} ta</h2>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                            <div className="glass-card" style={{ padding: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>SOATBAY TUSHUM (BUGUN)</h3>
                                <div style={{ height: '350px' }}>
                                    {hourlyData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={hourlyData}>
                                                <XAxis dataKey="name" stroke="var(--text-dim)" axisLine={false} tickLine={false} fontSize={12} />
                                                <YAxis stroke="var(--text-dim)" axisLine={false} tickLine={false} fontSize={12} />
                                                <Tooltip contentStyle={{ background: 'var(--bg-sidebar)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                                                <Bar dataKey="revenue" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={40} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)' }}>
                                            Bugun hali buyurtmalar tushmadi
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="glass-card" style={{ padding: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>TOIFALAR (BUGUN)</h3>
                                <div style={{ height: '350px' }}>
                                    {categoryData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={categoryData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {categoryData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip contentStyle={{ background: 'var(--bg-sidebar)', border: '1px solid var(--border)', borderRadius: '8px' }}/>
                                                <Legend layout="horizontal" verticalAlign="bottom" align="center" />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)' }}>
                                            Kategoriya ma'lumotlari yo'q
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div key="tarix" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="glass-card" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                            <CalendarDays size={24} color="var(--primary)" />
                            <h3 style={{ fontSize: '1.2rem' }}>KUNLIK SAVDO TARIXI</h3>
                        </div>
                        
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(255,255,255,0.02)', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                                        <th style={{ padding: '1.2rem' }}>SANA</th>
                                        <th style={{ padding: '1.2rem' }}>BUYURTMALAR SONI</th>
                                        <th style={{ padding: '1.2rem' }}>SOTILGAN MAHSULOTLAR</th>
                                        <th style={{ padding: '1.2rem' }}>O'RTACHA CHEK</th>
                                        <th style={{ padding: '1.2rem' }}>KUNLIK TUSHUM</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allDates.length > 0 ? allDates.map(dayInfo => {
                                        const totalItems = dayInfo.items.reduce((s,i) => s + (i.quantity || 1), 0);
                                        const avg = dayInfo.orderCount > 0 ? dayInfo.revenue / dayInfo.orderCount : 0;
                                        return (
                                            <tr key={dayInfo.date} style={{ borderBottom: '1px solid var(--border)', transition: '0.3s' }}>
                                                <td style={{ padding: '1.2rem', fontWeight: '700', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: dayInfo.date === todayKey ? 'var(--success)' : 'var(--border)' }}></div>
                                                    {dayInfo.date === todayKey ? 'Bugun' : dayInfo.dateObj.toLocaleDateString('uz-UZ', { day: '2-digit', month: 'long', year: 'numeric' })}
                                                </td>
                                                <td style={{ padding: '1.2rem', color: 'var(--text-dim)' }}>{dayInfo.orderCount} ta</td>
                                                <td style={{ padding: '1.2rem', color: 'var(--text-dim)' }}>{totalItems} ta</td>
                                                <td style={{ padding: '1.2rem', color: 'var(--text-dim)' }}>{Math.floor(avg).toLocaleString()} so'm</td>
                                                <td style={{ padding: '1.2rem', fontWeight: '800', color: 'var(--primary)', fontSize: '1.1rem' }}>{dayInfo.revenue.toLocaleString()} so'm</td>
                                            </tr>
                                        )
                                    }) : (
                                        <tr>
                                            <td colSpan="5" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-dim)' }}>
                                                Hozircha savdo tarixi mavjud emas
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Analytics;
