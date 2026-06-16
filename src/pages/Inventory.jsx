import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSupabaseData } from '../hooks/useSupabaseData';
import {
    Package,
    AlertTriangle,
    ArrowUpRight,
    RefreshCcw,
    Truck,
    Plus,
    X,
    Check,
    CalendarClock
} from 'lucide-react';

const INITIAL_INVENTORY = [];

const Inventory = () => {
    const { data: items, add: addItem, remove: removeItem } = useSupabaseData('inventory');
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newItem, setNewItem] = useState({ item: '', stock: '', min: '', unit: 'pcs', availableDate: '' });

    const handleRefresh = () => {
        setIsRefreshing(true);
        setTimeout(() => {
            setIsRefreshing(false);
        }, 1500);
    };

    const getStatus = (stock, min) => {
        const s = Number(stock);
        const m = Number(min);
        if (s === 0) return 'Out of Stock';
        if (s <= m) return s < m / 2 ? 'Critical' : 'Low Stock';
        return 'In Stock';
    };

    // Normalize item fields for both old (localStorage) and new (Supabase) schemas
    const norm = (item) => ({
        ...item,
        _name: item.name || item.item || '',
        _stock: item.quantity ?? item.stock ?? 0,
        _min: item.min_qty ?? item.min ?? 0,
        _date: item.last_updated || item.availableDate || null,
    });

    const handleAddItem = (e) => {
        e.preventDefault();
        const status = getStatus(newItem.stock, newItem.min);
        const itemToAdd = {
            id: Date.now(),
            name: newItem.item,
            quantity: Number(newItem.stock),
            min_qty: Number(newItem.min),
            unit: newItem.unit,
            status: status,
            last_updated: newItem.availableDate ? new Date(newItem.availableDate).toISOString() : new Date().toISOString()
        };
        addItem(itemToAdd);
        setShowAddModal(false);
        setNewItem({ item: '', stock: '', min: '', unit: 'pcs', availableDate: '' });
    };

    const statusConfig = {
        'In Stock':     { bg: 'rgba(16, 185, 129, 0.12)', color: 'var(--success)', label: 'MAVJUD' },
        'Low Stock':    { bg: 'rgba(245, 158, 11, 0.12)', color: 'var(--warning)', label: 'KAM QOLGAN' },
        'Critical':     { bg: 'rgba(239, 68, 68, 0.12)',  color: 'var(--danger)',  label: 'TANQIS' },
        'Out of Stock': { bg: 'rgba(100, 100, 120, 0.18)', color: '#a0a0b0',       label: 'OMBORDA YO\'Q' }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return null;
        const d = new Date(dateStr);
        return d.toLocaleDateString('uz-UZ', { day: '2-digit', month: 'long', year: 'numeric' });
    };

    const showAvailableDate = newItem.stock === '0' || Number(newItem.stock) === 0;

    return (
        <div className="inventory-page animate-fade-in" style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem' }}>INVENTAR VA OMBOR</h1>
                    <p style={{ color: 'var(--text-dim)' }}>Masalliqlarni boshqarish va omborni avtomatik ayirish.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={handleRefresh}
                        className="glass-card"
                        style={{
                            padding: '12px 20px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            border: '1px solid var(--primary)',
                            cursor: 'pointer',
                            opacity: isRefreshing ? 0.7 : 1
                        }}
                    >
                        <RefreshCcw size={18} className={isRefreshing ? 'animate-spin' : ''} />
                        <span>{isRefreshing ? 'Yangilanmoqda...' : 'Omborni yangilash'}</span>
                    </button>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="neon-btn"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <Plus size={18} />
                        <span>Mahsulot qo'shish</span>
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '8px' }}>JAMI MAHSULOTLAR</p>
                    <h2 style={{ fontSize: '1.5rem' }}>{items.length}</h2>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--warning)' }}>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '8px' }}>KAM QOLGAN</p>
                    <h2 style={{ fontSize: '1.5rem', color: 'var(--warning)' }}>{items.filter(i => i.status === 'Low Stock' || getStatus(i.quantity ?? i.stock ?? 0, i.min_qty ?? i.min ?? 0) === 'Low Stock').length}</h2>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--danger)' }}>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '8px' }}>TANQIS</p>
                    <h2 style={{ fontSize: '1.5rem', color: 'var(--danger)' }}>{items.filter(i => i.status === 'Critical' || getStatus(i.quantity ?? i.stock ?? 0, i.min_qty ?? i.min ?? 0) === 'Critical').length}</h2>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid #a0a0b0' }}>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '8px' }}>OMBORDA YO'Q</p>
                    <h2 style={{ fontSize: '1.5rem', color: '#a0a0b0' }}>{items.filter(i => i.status === 'Out of Stock' || getStatus(i.quantity ?? i.stock ?? 0, i.min_qty ?? i.min ?? 0) === 'Out of Stock').length}</h2>
                </div>
            </div>

            <div className="glass-card" style={{ overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.02)', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                                <th style={{ padding: '1.2rem' }}>MASALLIQ / MAHSULOT</th>
                                <th style={{ padding: '1.2rem' }}>JORIY MIQDOR</th>
                                <th style={{ padding: '1.2rem' }}>MIN. DARAJA</th>
                                <th style={{ padding: '1.2rem' }}>HOLAT</th>
                                <th style={{ padding: '1.2rem' }}>QACHON MAVJUD</th>
                                <th style={{ padding: '1.2rem' }}>AVTOMATIK AYIRISH</th>
                                <th style={{ padding: '1.2rem' }}>HARAKAT</th>
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence initial={false}>
                                {items.length > 0 ? items.map((rawItem) => {
                                    const item = norm(rawItem);
                                    const computedStatus = item.status || getStatus(item._stock, item._min);
                                    const cfg = statusConfig[computedStatus] || statusConfig['In Stock'];
                                    const isOutOfStock = computedStatus === 'Out of Stock';
                                    return (
                                        <motion.tr
                                            key={item.id}
                                            layout
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            style={{
                                                borderBottom: '1px solid var(--border)',
                                                transition: '0.3s',
                                                background: isOutOfStock ? 'rgba(100,100,120,0.07)' : 'transparent',
                                                opacity: isOutOfStock ? 0.75 : 1
                                            }}
                                            className="table-row-hover"
                                        >
                                            <td style={{ padding: '1.2rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ padding: '8px', background: 'var(--bg-body)', borderRadius: '8px', opacity: isOutOfStock ? 0.5 : 1 }}>
                                                    <Package size={18} />
                                                </div>
                                                <span style={{ fontWeight: '600' }}>{item._name}</span>
                                            </td>
                                            <td style={{ padding: '1.2rem' }}>
                                                <span style={{ fontWeight: '700', color: isOutOfStock ? '#a0a0b0' : 'inherit' }}>
                                                    {item._stock} {item.unit}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1.2rem', color: 'var(--text-dim)' }}>{item._min} {item.unit}</td>
                                            <td style={{ padding: '1.2rem' }}>
                                                <span style={{
                                                    padding: '4px 12px',
                                                    borderRadius: '20px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 'bold',
                                                    background: cfg.bg,
                                                    color: cfg.color
                                                }}>
                                                    {cfg.label}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1.2rem' }}>
                                                {isOutOfStock && item._date ? (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                        <CalendarClock size={15} color="var(--primary)" />
                                                        <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '600' }}>
                                                            {formatDate(item._date)}
                                                        </span>
                                                    </div>
                                                ) : isOutOfStock ? (
                                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Noma'lum</span>
                                                ) : (
                                                    <span style={{ fontSize: '0.8rem', color: 'var(--success)' }}>Hozir mavjud</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '1.2rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{ width: '32px', height: '18px', background: isOutOfStock ? '#444' : 'var(--primary)', borderRadius: '10px', position: 'relative', transition: '0.3s' }}>
                                                        <div style={{ position: 'absolute', right: isOutOfStock ? 'auto' : '2px', left: isOutOfStock ? '2px' : 'auto', top: '2px', width: '14px', height: '14px', background: 'white', borderRadius: '50%', transition: '0.3s' }}></div>
                                                    </div>
                                                    <span style={{ fontSize: '0.8rem', color: isOutOfStock ? 'var(--text-dim)' : 'inherit' }}>{isOutOfStock ? 'Nofaol' : 'Faol'}</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: '1.2rem' }}>
                                                <button
                                                    onClick={() => removeItem(item.id)}
                                                    style={{ background: 'transparent', border: '1px solid var(--danger)', padding: '6px 12px', borderRadius: '6px', color: 'var(--danger)', cursor: 'pointer' }}
                                                >
                                                    O'chirish
                                                </button>
                                            </td>
                                        </motion.tr>
                                    );
                                }) : (
                                    <tr>
                                        <td colSpan="7" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-dim)' }}>
                                            Ombor bo'sh. Mahsulot qo'shing.
                                        </td>
                                    </tr>
                                )}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Item Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0,0,0,0.5)',
                        backdropFilter: 'blur(8px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 2000,
                        padding: '20px'
                    }}>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            style={{
                                background: 'white',
                                width: '100%',
                                maxWidth: '500px',
                                borderRadius: '24px',
                                padding: '2rem',
                                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.2)'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>Yangi mahsulot qo'shish</h2>
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    style={{ background: 'var(--bg-body)', border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer' }}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '8px', fontWeight: '600' }}>MAHSULOT NOMI</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="Masalan: Go'sht, Non..."
                                        value={newItem.item}
                                        onChange={e => setNewItem({ ...newItem, item: e.target.value })}
                                        style={{ width: '100%', background: 'var(--bg-body)', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px 16px', outline: 'none' }}
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ display: 'block', color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '8px', fontWeight: '600' }}>MIQDOR</label>
                                        <input
                                            required
                                            type="number"
                                            min="0"
                                            placeholder="0"
                                            value={newItem.stock}
                                            onChange={e => setNewItem({ ...newItem, stock: e.target.value })}
                                            style={{ width: '100%', background: 'var(--bg-body)', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px 16px', outline: 'none' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '8px', fontWeight: '600' }}>MINIMUM DARAJA</label>
                                        <input
                                            required
                                            type="number"
                                            min="0"
                                            placeholder="0"
                                            value={newItem.min}
                                            onChange={e => setNewItem({ ...newItem, min: e.target.value })}
                                            style={{ width: '100%', background: 'var(--bg-body)', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px 16px', outline: 'none' }}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label style={{ display: 'block', color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '8px', fontWeight: '600' }}>O'LCHOV BIRLIGI</label>
                                    <select
                                        value={newItem.unit}
                                        onChange={e => setNewItem({ ...newItem, unit: e.target.value })}
                                        style={{ width: '100%', background: 'var(--bg-body)', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px 16px', outline: 'none' }}
                                    >
                                        <option value="pcs">Dona (pcs)</option>
                                        <option value="kg">Kilogram (kg)</option>
                                        <option value="L">Litr (L)</option>
                                        <option value="box">Quti (box)</option>
                                    </select>
                                </div>

                                {/* Show available date field only when stock is 0 */}
                                <AnimatePresence>
                                    {(newItem.stock === '0' || (newItem.stock !== '' && Number(newItem.stock) === 0)) && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            style={{ overflow: 'hidden' }}
                                        >
                                            <div style={{
                                                background: 'rgba(100,100,200,0.07)',
                                                border: '1px solid rgba(100,100,200,0.2)',
                                                borderRadius: '12px',
                                                padding: '1rem'
                                            }}>
                                                <label style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    color: 'var(--primary)',
                                                    fontSize: '0.8rem',
                                                    marginBottom: '8px',
                                                    fontWeight: '600'
                                                }}>
                                                    <CalendarClock size={14} />
                                                    QACHON MAVJUD BO'LADI?
                                                </label>
                                                <input
                                                    type="date"
                                                    value={newItem.availableDate}
                                                    min={new Date().toISOString().split('T')[0]}
                                                    onChange={e => setNewItem({ ...newItem, availableDate: e.target.value })}
                                                    style={{
                                                        width: '100%',
                                                        background: 'var(--bg-body)',
                                                        border: '1px solid var(--border)',
                                                        borderRadius: '10px',
                                                        padding: '10px 14px',
                                                        outline: 'none',
                                                        fontSize: '0.9rem'
                                                    }}
                                                />
                                                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '6px' }}>
                                                    Mahsulot omborda bo'lmagani uchun buyurtma berib bo'lmaydi.
                                                </p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <button
                                    type="submit"
                                    className="neon-btn"
                                    style={{ width: '100%', marginTop: '0.5rem', padding: '15px' }}
                                >
                                    Saqlash
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <style>{`
                .table-row-hover:hover {
                    background: rgba(0, 0, 0, 0.01);
                }
                .animate-spin {
                    animation: spin 1s linear infinite;
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default Inventory;
