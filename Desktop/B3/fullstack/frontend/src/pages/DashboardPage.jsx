import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight, Plus, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';

const formaterMontant = (n) =>
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);

const NOMS_MOIS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

function CarteStat({ titre, montant, icone: Icone, couleur, evolution, sousTitre }) {
    return (
        <div className="carte-stat anime-apparition" style={{ flex: 1, minWidth: 200 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <p style={{ fontSize: 12, color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{titre}</p>
                    <p style={{ fontSize: 28, fontWeight: 800, color: couleur, marginTop: 4 }}>
                        {formaterMontant(montant)}
                    </p>
                    {sousTitre && <p style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{sousTitre}</p>}
                </div>
                <div style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: `${couleur}20`, display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <Icone size={22} color={couleur} />
                </div>
            </div>
            {evolution !== undefined && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 12 }}>
                    {evolution >= 0 ? <ArrowUpRight size={14} color="#22c55e" /> : <ArrowDownRight size={14} color="#ef4444" />}
                    <span style={{ fontSize: 12, color: evolution >= 0 ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
                        {Math.abs(evolution).toFixed(1)}%
                    </span>
                    <span style={{ fontSize: 12, color: '#475569' }}>vs mois dernier</span>
                </div>
            )}
        </div>
    );
}

function Squelette({ hauteur = 200 }) {
    return <div className="squelette" style={{ height: hauteur, borderRadius: 16 }} />;
}

export default function PageTableauDeBord() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [transactionsRecentes, setTransactionsRecentes] = useState([]);
    const [chargement, setChargement] = useState(true);
    const maintenant = new Date();
    const [moisSelectionne, setMoisSelectionne] = useState(maintenant.getMonth() + 1);
    const [anneeSelectionnee] = useState(maintenant.getFullYear());

    useEffect(() => {
        setChargement(true);
        Promise.all([
            api.get(`/stats/dashboard?year=${anneeSelectionnee}&month=${moisSelectionne}`),
            api.get('/transactions?limit=6&page=1')
        ])
            .then(([reponseStats, reponseTx]) => {
                setStats(reponseStats.data);
                setTransactionsRecentes(reponseTx.data.data || []);
            })
            .finally(() => setChargement(false));
    }, [moisSelectionne, anneeSelectionnee]);

    const donneesMensuelles = stats?.yearlyTrend.map(d => ({
        ...d,
        month: NOMS_MOIS[parseInt(d.month.split('-')[1]) - 1],
    })) || [];

    const donneesCategories = (stats?.categoryBreakdown || [])
        .filter(c => c.total > 0)
        .map(c => ({ name: c.name, value: parseFloat(c.total), color: c.color }));

    const salutation = () => {
        const heure = maintenant.getHours();
        if (heure < 12) return 'Bonjour';
        if (heure < 18) return 'Bon après-midi';
        return 'Bonsoir';
    };

    const styleTooltip = {
        contentStyle: { background: '#1e1e3a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 12 },
        labelStyle: { color: '#e2e8f0' },
        formatter: (valeur) => [formaterMontant(valeur)],
    };

    return (
        <div className="contenu-principal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
                <div>
                    <h1 style={{ fontSize: 24, fontWeight: 800, color: '#e2e8f0' }}>
                        {salutation()}, {user?.firstName} 👋
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 14, marginTop: 2 }}>
                        {format(maintenant, 'EEEE d MMMM yyyy', { locale: fr })}
                    </p>
                </div>
                <Link to="/transactions" style={{ textDecoration: 'none' }}>
                    <button className="bouton-primaire" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Plus size={18} />
                        Nouvelle transaction
                    </button>
                </Link>
            </div>

            <div style={{ display: 'flex', gap: 6, marginBottom: 24, flexWrap: 'wrap' }}>
                {NOMS_MOIS.map((mois, index) => (
                    <button
                        key={index}
                        onClick={() => setMoisSelectionne(index + 1)}
                        style={{
                            padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 500,
                            cursor: 'pointer', transition: 'all 0.2s',
                            background: moisSelectionne === index + 1 ? '#6366f1' : 'rgba(255,255,255,0.05)',
                            color: moisSelectionne === index + 1 ? 'white' : '#94a3b8',
                            border: moisSelectionne === index + 1 ? 'none' : '1px solid rgba(255,255,255,0.08)',
                            boxShadow: moisSelectionne === index + 1 ? '0 4px 12px rgba(99,102,241,0.4)' : 'none'
                        }}
                    >
                        {mois}
                    </button>
                ))}
            </div>

            {chargement ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
                    {[1, 2, 3].map(i => <Squelette key={i} hauteur={120} />)}
                </div>
            ) : (
                <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
                    <CarteStat
                        titre="Solde global" montant={stats?.global.balance ?? 0}
                        icone={Wallet} couleur={stats?.global.balance >= 0 ? '#6366f1' : '#ef4444'}
                        sousTitre="Toutes les périodes"
                    />
                    <CarteStat
                        titre="Revenus du mois" montant={stats?.monthly.income ?? 0}
                        icone={TrendingUp} couleur="#22c55e"
                        sousTitre={`${NOMS_MOIS[moisSelectionne - 1]} ${anneeSelectionnee}`}
                    />
                    <CarteStat
                        titre="Dépenses du mois" montant={stats?.monthly.expense ?? 0}
                        icone={TrendingDown} couleur="#ef4444"
                        sousTitre={`${NOMS_MOIS[moisSelectionne - 1]} ${anneeSelectionnee}`}
                    />
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: 20, marginBottom: 20 }}>
                <div className="carte-stat">
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 20 }}>
                        Évolution annuelle {anneeSelectionnee}
                    </h3>
                    {chargement ? <Squelette /> : (
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={donneesMensuelles} barSize={12}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}€`} />
                                <Tooltip {...styleTooltip} />
                                <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
                                <Bar dataKey="income" name="Revenus" fill="#22c55e" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="expense" name="Dépenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className="carte-stat">
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 16 }}>
                        Catégories ce mois
                    </h3>
                    {chargement ? <Squelette hauteur={200} /> : donneesCategories.length > 0 ? (
                        <>
                            <ResponsiveContainer width="100%" height={160}>
                                <PieChart>
                                    <Pie data={donneesCategories} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                                        {donneesCategories.map((entree, i) => (
                                            <Cell key={i} fill={entree.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip {...styleTooltip} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                                {donneesCategories.slice(0, 4).map((d, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                                            <span style={{ color: '#94a3b8' }}>{d.name}</span>
                                        </div>
                                        <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{formaterMontant(d.value)}</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '40px 0', color: '#475569' }}>
                            <p style={{ fontSize: 13 }}>Aucune donnée ce mois</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="carte-stat">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0' }}>Transactions récentes</h3>
                    <Link to="/transactions" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4, color: '#818cf8', fontSize: 13, fontWeight: 500 }}>
                        Voir tout <ArrowRight size={14} />
                    </Link>
                </div>
                {chargement ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {[1, 2, 3, 4].map(i => <Squelette key={i} hauteur={52} />)}
                    </div>
                ) : transactionsRecentes.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '32px 0', color: '#475569' }}>
                        <p>Aucune transaction. <Link to="/transactions" style={{ color: '#818cf8' }}>Ajouter la première !</Link></p>
                    </div>
                ) : (
                    <div>
                        {transactionsRecentes.map(tx => (
                            <div key={tx.id} className="ligne-tableau" style={{ gridTemplateColumns: 'auto 1fr auto auto', gap: 12 }}>
                                <div style={{
                                    width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                                    background: tx.category ? `${tx.category.color}20` : 'rgba(255,255,255,0.05)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
                                }}>
                                    {tx.category?.icon || (tx.type === 'income' ? '💰' : '💸')}
                                </div>
                                <div>
                                    <p style={{ fontSize: 14, fontWeight: 500, color: '#e2e8f0' }}>{tx.description}</p>
                                    <p style={{ fontSize: 12, color: '#64748b' }}>
                                        {tx.category?.name || 'Sans catégorie'} • {format(new Date(tx.date), 'd MMM', { locale: fr })}
                                    </p>
                                </div>
                                <span
                                    className={tx.type === 'income' ? 'badge-revenu' : 'badge-depense'}
                                    style={{ fontSize: 11, padding: '3px 8px', borderRadius: 6, fontWeight: 600, whiteSpace: 'nowrap' }}
                                >
                                    {tx.type === 'income' ? '+ Revenu' : '- Dépense'}
                                </span>
                                <p style={{ fontSize: 15, fontWeight: 700, color: tx.type === 'income' ? '#22c55e' : '#ef4444', textAlign: 'right', minWidth: 90 }}>
                                    {tx.type === 'income' ? '+' : '-'}{formaterMontant(tx.amount)}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
