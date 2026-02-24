import { useState, useEffect } from 'react';
import api from '../api/axios';
import {
    BarChart, Bar, PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    XAxis, YAxis, CartesianGrid, Legend, AreaChart, Area
} from 'recharts';

const formaterMontant = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);

const NOMS_MOIS_COURTS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
const NOMS_MOIS_LONGS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

function Squelette({ hauteur = 300 }) {
    return <div className="squelette" style={{ height: hauteur, borderRadius: 14 }} />;
}

const styleTooltip = {
    contentStyle: { background: '#1e1e3a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 12 },
    formatter: (v) => [formaterMontant(v)],
};

export default function PageStatistiques() {
    const [stats, setStats] = useState(null);
    const [chargement, setChargement] = useState(true);
    const maintenant = new Date();
    const [moisSelectionne, setMoisSelectionne] = useState(maintenant.getMonth() + 1);
    const [anneeSelectionnee, setAnneeSelectionnee] = useState(maintenant.getFullYear());

    useEffect(() => {
        setChargement(true);
        api.get(`/stats/dashboard?year=${anneeSelectionnee}&month=${moisSelectionne}`)
            .then(res => setStats(res.data))
            .finally(() => setChargement(false));
    }, [moisSelectionne, anneeSelectionnee]);

    const tendanceMensuelle = (stats?.yearlyTrend || []).map(d => ({
        ...d,
        month: NOMS_MOIS_COURTS[parseInt(d.month.split('-')[1]) - 1],
        solde: (parseFloat(d.income) || 0) - (parseFloat(d.expense) || 0),
    }));

    const donneesCategories = (stats?.categoryBreakdown || []).map(d => ({
        name: d.name, value: parseFloat(d.total), color: d.color, type: d.type
    }));

    const categoriesDepenses = donneesCategories.filter(d => d.type === 'expense');
    const categoriesRevenus = donneesCategories.filter(d => d.type === 'income');

    const tauxEpargne = stats
        ? stats.monthly.income > 0
            ? ((stats.monthly.income - stats.monthly.expense) / stats.monthly.income * 100).toFixed(1)
            : 0
        : 0;

    const cartesResume = [
        { etiquette: 'Revenus', valeur: stats?.monthly.income, couleur: '#22c55e', icone: '📈', fond: 'rgba(34,197,94,0.1)' },
        { etiquette: 'Dépenses', valeur: stats?.monthly.expense, couleur: '#ef4444', icone: '📉', fond: 'rgba(239,68,68,0.1)' },
        { etiquette: 'Économies', valeur: stats?.monthly.balance, couleur: stats?.monthly.balance >= 0 ? '#6366f1' : '#ef4444', icone: '💰', fond: 'rgba(99,102,241,0.1)' },
        { etiquette: "Taux d'épargne", valeur: null, affichage: `${tauxEpargne}%`, couleur: parseFloat(tauxEpargne) >= 20 ? '#22c55e' : parseFloat(tauxEpargne) >= 0 ? '#f59e0b' : '#ef4444', icone: '🎯', fond: 'rgba(245,158,11,0.1)' },
    ];

    return (
        <div className="contenu-principal">
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 22, fontWeight: 800, color: '#e2e8f0' }}>Statistiques</h1>
                <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>Analyse de votre situation financière</p>
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
                <select
                    className="champ-sombre" style={{ fontSize: 13, width: 150 }}
                    value={moisSelectionne}
                    onChange={e => setMoisSelectionne(Number(e.target.value))}
                >
                    {NOMS_MOIS_LONGS.map((mois, i) => (
                        <option key={i} value={i + 1}>{mois}</option>
                    ))}
                </select>
                <select
                    className="champ-sombre" style={{ fontSize: 13, width: 100 }}
                    value={anneeSelectionnee}
                    onChange={e => setAnneeSelectionnee(Number(e.target.value))}
                >
                    {[maintenant.getFullYear() - 2, maintenant.getFullYear() - 1, maintenant.getFullYear()].map(annee => (
                        <option key={annee} value={annee}>{annee}</option>
                    ))}
                </select>
            </div>

            {chargement ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
                    {[1, 2, 3, 4].map(i => <Squelette key={i} hauteur={100} />)}
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
                    {cartesResume.map(({ etiquette, valeur, affichage, couleur, icone, fond }) => (
                        <div key={etiquette} className="carte-stat anime-apparition">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <p style={{ fontSize: 11, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{etiquette}</p>
                                    <p style={{ fontSize: 24, fontWeight: 800, color: couleur, marginTop: 4 }}>
                                        {affichage || formaterMontant(valeur ?? 0)}
                                    </p>
                                </div>
                                <div style={{ width: 40, height: 40, borderRadius: 10, background: fond, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                                    {icone}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
                <div className="carte-stat">
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 20 }}>
                        Évolution annuelle {anneeSelectionnee}
                    </h3>
                    {chargement ? <Squelette /> : (
                        <ResponsiveContainer width="100%" height={250}>
                            <AreaChart data={tendanceMensuelle}>
                                <defs>
                                    <linearGradient id="degradeRevenus" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="degradeDepenses" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}€`} />
                                <Tooltip {...styleTooltip} />
                                <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
                                <Area type="monotone" dataKey="income" name="Revenus" stroke="#22c55e" strokeWidth={2} fill="url(#degradeRevenus)" />
                                <Area type="monotone" dataKey="expense" name="Dépenses" stroke="#ef4444" strokeWidth={2} fill="url(#degradeDepenses)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className="carte-stat">
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 16 }}>
                        Dépenses par catégorie
                    </h3>
                    {chargement ? <Squelette /> : categoriesDepenses.length > 0 ? (
                        <>
                            <ResponsiveContainer width="100%" height={180}>
                                <PieChart>
                                    <Pie data={categoriesDepenses} cx="50%" cy="50%" innerRadius={50} outerRadius={78} paddingAngle={3} dataKey="value">
                                        {categoriesDepenses.map((entree, i) => (
                                            <Cell key={i} fill={entree.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip {...styleTooltip} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                {categoriesDepenses.slice(0, 5).map((d, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                                            <div style={{ width: 9, height: 9, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                                            <span style={{ color: '#94a3b8', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</span>
                                        </div>
                                        <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{formaterMontant(d.value)}</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '60px 0', color: '#475569', fontSize: 13 }}>
                            Aucune dépense ce mois
                        </div>
                    )}
                </div>
            </div>

            <div className="carte-stat">
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 20 }}>Solde mensuel net</h3>
                {chargement ? <Squelette hauteur={180} /> : (
                    <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={tendanceMensuelle} barSize={18}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}€`} />
                            <Tooltip
                                contentStyle={{ background: '#1e1e3a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 12 }}
                                formatter={v => [formaterMontant(v), 'Solde net']}
                            />
                            <Bar dataKey="solde" name="Balance" radius={[6, 6, 0, 0]}>
                                {tendanceMensuelle.map((entree, index) => (
                                    <Cell key={index} fill={entree.solde >= 0 ? '#6366f1' : '#ef4444'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}
