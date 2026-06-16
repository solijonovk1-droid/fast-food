import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useSupabaseData(table, orderBy = 'created_at', ascending = false) {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            const { data: records, error } = await supabase
                .from(table)
                .select('*')
                .order(orderBy, { ascending });
            if (!error && records) {
                const processed = table === 'products' ? records.map(r => {
                    if (r.img && typeof r.img === 'string' && r.img.includes('|||')) {
                        const parts = r.img.split('|||');
                        try {
                            return { ...r, img: parts[0], ingredients: JSON.parse(parts[1]) };
                        } catch(e) { return r; }
                    }
                    return r;
                }) : records;
                setData(processed);
            }
            setLoading(false);
        };
        fetchData();

        const sub = supabase.channel(`${table}_changes`)
            .on('postgres_changes', { event: '*', schema: 'public', table: table }, (payload) => {
                const processRecord = (r) => {
                    if (table === 'products' && r.img && typeof r.img === 'string' && r.img.includes('|||')) {
                        const parts = r.img.split('|||');
                        try {
                            return { ...r, img: parts[0], ingredients: JSON.parse(parts[1]) };
                        } catch(e) { return r; }
                    }
                    return r;
                };

                if (payload.eventType === 'INSERT') {
                    const newRec = processRecord(payload.new);
                    setData(prev => {
                        if (prev.find(item => item.id === newRec.id)) return prev;
                        return ascending ? [...prev, newRec] : [newRec, ...prev];
                    });
                } else if (payload.eventType === 'UPDATE') {
                    const newRec = processRecord(payload.new);
                    setData(prev => prev.map(item => item.id === newRec.id ? newRec : item));
                } else if (payload.eventType === 'DELETE') {
                    setData(prev => prev.filter(item => item.id !== payload.old.id));
                }
            })
            .subscribe();

        return () => supabase.removeChannel(sub);
    }, [table, orderBy, ascending]);

    const add = async (record) => {
        let dbRecord = { ...record };
        if (table === 'products' && record.ingredients !== undefined) {
            dbRecord.img = `${record.img || ''}|||${JSON.stringify(record.ingredients)}`;
            delete dbRecord.ingredients;
        }
        // Optimistic update
        setData(prev => ascending ? [...prev, record] : [record, ...prev]);
        await supabase.from(table).insert(dbRecord);
    };

    const update = async (id, updates) => {
        let dbUpdates = { ...updates };
        if (table === 'products' && updates.ingredients !== undefined) {
            dbUpdates.img = `${updates.img || ''}|||${JSON.stringify(updates.ingredients)}`;
            delete dbUpdates.ingredients;
        }
        // Optimistic update
        setData(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
        await supabase.from(table).update(dbUpdates).eq('id', id);
    };

    const remove = async (id) => {
        // Optimistic update
        setData(prev => prev.filter(item => item.id !== id));
        await supabase.from(table).delete().eq('id', id);
    };

    // Override the whole table (for bulk operations if necessary)
    const setAll = async (newData) => {
        setData(newData);
    };

    return { data, loading, add, update, remove, setData: setAll };
}
