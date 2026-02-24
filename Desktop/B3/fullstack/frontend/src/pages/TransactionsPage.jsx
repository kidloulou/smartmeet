import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { Plus, Edit2, Trash2, Search, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';

const formaterMontant = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);

function ModalTransaction({ transaction, categories, onFermer, onSauvegarder }) {
    const [formulaire, setFormulaire] = useState({
        description: transaction?.description || '',
        amount: transaction?.amount || '',
        type: transaction?.type || 'expense',
        date: transaction?.date || new Date().toISOString().split('T')[0],
        categoryId: transaction?.category?.id || '',
        notes: transaction?.notes || '',
    });
    const [erreurs, setErreurs] = useState({});
    const [chargement, setChargement] = useState(false);

    const categoriesFiltrees = categories.filter(c => c.type === formulaire.type);

    const valider = () => {
        const e = {};
        if (!formulaire.description.trim()) e.description = 'Description requise';
        if (!formulaire.amount || parseFloat(formulaire.amount) <= 0) e.amount = 'Montant invalide';
        if (!formulaire.date) e.date = 'Date requise';
        setErreurs(e);
        return Object.keys(e).length === 0;
    };

    const gererSoumission = async (e) => {
        e.preventDefault();
        if (!valider()) return;
        setChargement(true);
        try {
            const donnees = { ...formulaire, amount: parseFloat(formulaire.amount), categoryId: formulaire.categoryId || null };
            if (transaction) {
                await api.put(`/transactions/${transaction.id}`, donnees);
                toast.success('Transaction mise à jour !');
            } else {
                await api.post('/transactions', donnees);
                toast.success('Transaction ajoutée !');
            }
            onSauvegarder();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors de la sauvegarde.');
        } finally {
            setChargement(false);
        }
    };

    return (
        <div className="fond-modal" onClick={onFermer}>
            <div className="boite-modal" onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 700, color: '#e2e8f0' }}>
                        {transaction ? 'Modifier la transaction' : 'Nouvelle transaction'}
                    </h2>
                    <button onClick={onFermer} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                        <X size={20} />
                    </button>
                </div>

                <div style={{ display: 'flex', gap: 8, marginBottom: 18, background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 4 }}>
                    {['expense', 'income'].map(type => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => setFormulaire({ ...formulaire, type, categoryId: '' })}
                            style={{
                                flex: 1, padding: '8px', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer', border: 'none',
                                background: formulaire.type === type ? (type === 'income' ? '#22c55e' : '#ef4444') : 'transparent',
                                color: formulaire.type === type ? 'white' : '#64748b',
                                transition: 'all 0.2s'
                            }}
                        >
                            {type === 'income' ? '💰 Revenu' : '💸 Dépense'}
                        </button>
                    ))}
                </div>

                <form onSubmit={gererSoumission} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                            <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Montant (€)</label>
                            <input
                                id="tx-montant"
                                type="number" step="0.01" min="0"
                                className="champ-sombre" style={{ fontSize: 13 }}
                                placeholder="0.00"
                                value={formulaire.amount}
                                onChange={e => setFormulaire({ ...formulaire, amount: e.target.value })}
                            />
                            {erreurs.amount && <p style={{ fontSize: 11, color: '#ef4444', marginTop: 4 }}>{erreurs.amount}</p>}
                        </div>
                        <div>
                            <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Date</label>
                            <input
                                id="tx-date"
                                type="date"
                                className="champ-sombre" style={{ fontSize: 13 }}
                                value={formulaire.date}
                                onChange={e => setFormulaire({ ...formulaire, date: e.target.value })}
                            />
                            {erreurs.date && <p style={{ fontSize: 11, color: '#ef4444', marginTop: 4 }}>{erreurs.date}</p>}
                        </div>
                    </div>

                    <div>
                        <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Description</label>
                        <input
                            id="tx-description"
                            type="text"
                            className="champ-sombre" style={{ fontSize: 13 }}
                            placeholder="ex: Courses Carrefour"
                            value={formulaire.description}
                            onChange={e => setFormulaire({ ...formulaire, description: e.target.value })}
                        />
                        {erreurs.description && <p style={{ fontSize: 11, color: '#ef4444', marginTop: 4 }}>{erreurs.description}</p>}
                    </div>

                    <div>
                        <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Catégorie</label>
                        <select
                            id="tx-categorie"
                            className="champ-sombre" style={{ fontSize: 13 }}
                            value={formulaire.categoryId}
                            onChange={e => setFormulaire({ ...formulaire, categoryId: e.target.value })}
                        >
                            <option value="">Sans catégorie</option>
                            {categoriesFiltrees.map(c => (
                                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Notes (optionnel)</label>
                        <input
                            id="tx-notes"
                            type="text"
                            className="champ-sombre" style={{ fontSize: 13 }}
                            placeholder="Informations complémentaires..."
                            value={formulaire.notes}
                            onChange={e => setFormulaire({ ...formulaire, notes: e.target.value })}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                        <button type="button" className="bouton-discret" style={{ flex: 1 }} onClick={onFermer}>Annuler</button>
                        <button id="tx-valider" type="submit" className="bouton-primaire" style={{ flex: 2 }} disabled={chargement}>
                            {chargement ? 'Sauvegarde...' : (transaction ? 'Modifier' : 'Ajouter')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function PageTransactions() {
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [chargement, setChargement] = useState(true);
    const [modal, setModal] = useState(null);
    const [filtres, setFiltres] = useState({ type: '', categorie: '' });
    const [recherche, setRecherche] = useState('');

    const chargerTransactions = useCallback(async (page = 1) => {
        setChargement(true);
        try {
            const params = new URLSearchParams({ page, limit: 15 });
            if (filtres.type) params.append('type', filtres.type);
            if (filtres.categorie) params.append('category', filtres.categorie);
            if (recherche) params.append('search', recherche);
            const res = await api.get(`/transactions?${params}`);
            setTransactions(res.data.data || []);
            setPagination({ page: res.data.page, pages: res.data.pages, total: res.data.total });
        } finally {
            setChargement(false);
        }
    }, [filtres, recherche]);

    useEffect(() => { chargerTransactions(1); }, [chargerTransactions]);
    useEffect(() => { api.get('/categories').then(res => setCategories(res.data)); }, []);

    const gererSuppression = async (id) => {
        if (!confirm('Supprimer cette transaction ?')) return;
        await api.delete(`/transactions/${id}`);
        toast.success('Transaction supprimée.');
        chargerTransactions(pagination.page);
    };

    const gererSauvegarde = () => {
        setModal(null);
        chargerTransactions(1);
    };

    const effacerFiltres = () => {
        setFiltres({ type: '', categorie: '' });
        setRecherche('');
    };

    const filtresActifs = filtres.type || filtres.categorie || recherche;

    return (
        <div className="contenu-principal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 800, color: '#e2e8f0' }}>Transactions</h1>
                    <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>
                        {pagination.total} opération{pagination.total !== 1 ? 's' : ''} au total
                    </p>
                </div>
                <button id="ouvrir-ajout-transaction" className="bouton-primaire" style={{ display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => setModal('creer')}>
                    <Plus size={18} /> Ajouter
                </button>
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                    <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                    <input
                        id="tx-recherche"
                        type="text"
                        className="champ-sombre" style={{ paddingLeft: 36, fontSize: 13 }}
                        placeholder="Rechercher..."
                        value={recherche}
                        onChange={e => setRecherche(e.target.value)}
                    />
                </div>
                <select
                    id="tx-filtre-type"
                    className="champ-sombre" style={{ fontSize: 13, width: 140 }}
                    value={filtres.type}
                    onChange={e => setFiltres({ ...filtres, type: e.target.value })}
                >
                    <option value="">Tous les types</option>
                    <option value="income">Revenus</option>
                    <option value="expense">Dépenses</option>
                </select>
                <select
                    id="tx-filtre-categorie"
                    className="champ-sombre" style={{ fontSize: 13, width: 160 }}
                    value={filtres.categorie}
                    onChange={e => setFiltres({ ...filtres, categorie: e.target.value })}
                >
                    <option value="">Toutes les catégories</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
                {filtresActifs && (
                    <button className="bouton-discret" style={{ display: 'flex', alignItems: 'center', gap: 6 }} onClick={effacerFiltres}>
                        <X size={14} /> Effacer
                    </button>
                )}
            </div>

            <div className="carte-stat" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto auto auto', gap: 12, padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {['', 'Description', 'Date', 'Montant', ''].map((entete, i) => (
                        <span key={i} style={{ fontSize: 11, fontWeight: 600, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{entete}</span>
                    ))}
                </div>

                {chargement ? (
                    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="squelette" style={{ height: 52, borderRadius: 10 }} />
                        ))}
                    </div>
                ) : transactions.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '48px 0', color: '#475569' }}>
                        <p style={{ fontSize: 32, marginBottom: 12 }}>💸</p>
                        <p style={{ fontWeight: 600, color: '#64748b' }}>Aucune transaction trouvée</p>
                        <p style={{ fontSize: 13, marginTop: 4 }}>Ajoutez votre première transaction</p>
                    </div>
                ) : (
                    transactions.map(tx => (
                        <div key={tx.id} className="ligne-tableau" style={{ gridTemplateColumns: 'auto 1fr auto auto auto', gap: 12 }}>
                            <div style={{
                                width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                                background: tx.category ? `${tx.category.color}20` : 'rgba(255,255,255,0.05)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16
                            }}>
                                {tx.category?.icon || (tx.type === 'income' ? '💰' : '💸')}
                            </div>
                            <div>
                                <p style={{ fontSize: 14, fontWeight: 500, color: '#e2e8f0' }}>{tx.description}</p>
                                <p style={{ fontSize: 11, color: '#64748b' }}>{tx.category?.name || 'Sans catégorie'}</p>
                            </div>
                            <span style={{ fontSize: 12, color: '#64748b', whiteSpace: 'nowrap' }}>
                                {format(new Date(tx.date), 'd MMM yyyy', { locale: fr })}
                            </span>
                            <p style={{ fontSize: 14, fontWeight: 700, color: tx.type === 'income' ? '#22c55e' : '#ef4444', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                {tx.type === 'income' ? '+' : '-'}{formaterMontant(tx.amount)}
                            </p>
                            <div style={{ display: 'flex', gap: 6 }}>
                                <button className="bouton-discret" style={{ padding: '5px 8px' }} onClick={() => setModal(tx)}>
                                    <Edit2 size={13} />
                                </button>
                                <button className="bouton-danger" style={{ padding: '5px 8px' }} onClick={() => gererSuppression(tx.id)}>
                                    <Trash2 size={13} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {pagination.pages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 20 }}>
                    <button
                        className="bouton-discret" style={{ padding: '8px 12px' }}
                        onClick={() => chargerTransactions(pagination.page - 1)}
                        disabled={pagination.page === 1}
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <span style={{ fontSize: 13, color: '#94a3b8' }}>Page {pagination.page} / {pagination.pages}</span>
                    <button
                        className="bouton-discret" style={{ padding: '8px 12px' }}
                        onClick={() => chargerTransactions(pagination.page + 1)}
                        disabled={pagination.page === pagination.pages}
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            )}

            {modal && (
                <ModalTransaction
                    transaction={modal === 'creer' ? null : modal}
                    categories={categories}
                    onFermer={() => setModal(null)}
                    onSauvegarder={gererSauvegarde}
                />
            )}
        </div>
    );
}
