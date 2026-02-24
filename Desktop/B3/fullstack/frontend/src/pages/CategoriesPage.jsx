import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

const ICONES_DISPONIBLES = ['💼', '💻', '📈', '🏠', '🛒', '🚗', '🎮', '⚕️', '📱', '🍕', '✈️', '📚', '🎵', '💄', '🐾', '⚽', '🎁', '🏋️', '🍺', '📦'];
const COULEURS_DISPONIBLES = ['#22c55e', '#10b981', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#14b8a6'];

function ModalCategorie({ categorie, onFermer, onSauvegarder }) {
    const [formulaire, setFormulaire] = useState({
        name: categorie?.name || '',
        type: categorie?.type || 'expense',
        color: categorie?.color || '#6366f1',
        icon: categorie?.icon || '💼',
    });
    const [erreurs, setErreurs] = useState({});
    const [chargement, setChargement] = useState(false);

    const valider = () => {
        const e = {};
        if (!formulaire.name.trim() || formulaire.name.length < 2) e.name = 'Nom trop court (min 2 caractères)';
        setErreurs(e);
        return Object.keys(e).length === 0;
    };

    const gererSoumission = async (e) => {
        e.preventDefault();
        if (!valider()) return;
        setChargement(true);
        try {
            if (categorie) {
                await api.put(`/categories/${categorie.id}`, formulaire);
                toast.success('Catégorie modifiée !');
            } else {
                await api.post('/categories', formulaire);
                toast.success('Catégorie créée !');
            }
            onSauvegarder();
        } catch (err) {
            const messages = err.response?.data?.errors;
            if (messages) setErreurs(messages);
            else toast.error(err.response?.data?.message || 'Erreur.');
        } finally {
            setChargement(false);
        }
    };

    return (
        <div className="fond-modal" onClick={onFermer}>
            <div className="boite-modal" onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 700, color: '#e2e8f0' }}>
                        {categorie ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
                    </h2>
                    <button onClick={onFermer} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={gererSoumission} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: 16, padding: '14px 16px', borderRadius: 12,
                        background: `${formulaire.color}15`, border: `1px solid ${formulaire.color}40`
                    }}>
                        <div style={{
                            width: 48, height: 48, borderRadius: 12,
                            background: `${formulaire.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22
                        }}>
                            {formulaire.icon}
                        </div>
                        <div>
                            <p style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0' }}>{formulaire.name || 'Prévisualisation'}</p>
                            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, background: `${formulaire.color}20`, color: formulaire.color, fontWeight: 600 }}>
                                {formulaire.type === 'income' ? 'Revenu' : 'Dépense'}
                            </span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 4 }}>
                        {['expense', 'income'].map(type => (
                            <button key={type} type="button" onClick={() => setFormulaire({ ...formulaire, type })}
                                style={{
                                    flex: 1, padding: '7px', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer', border: 'none',
                                    background: formulaire.type === type ? (type === 'income' ? '#22c55e' : '#ef4444') : 'transparent',
                                    color: formulaire.type === type ? 'white' : '#64748b',
                                    transition: 'all 0.2s'
                                }}>
                                {type === 'income' ? '📈 Revenu' : '📉 Dépense'}
                            </button>
                        ))}
                    </div>

                    <div>
                        <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Nom de la catégorie</label>
                        <input
                            id="cat-nom"
                            type="text"
                            className="champ-sombre" style={{ fontSize: 13 }}
                            placeholder="ex: Alimentation"
                            value={formulaire.name}
                            onChange={e => setFormulaire({ ...formulaire, name: e.target.value })}
                        />
                        {erreurs.name && <p style={{ fontSize: 11, color: '#ef4444', marginTop: 4 }}>{erreurs.name}</p>}
                    </div>

                    <div>
                        <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8, display: 'block', fontWeight: 500 }}>Couleur</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {COULEURS_DISPONIBLES.map(couleur => (
                                <button key={couleur} type="button" onClick={() => setFormulaire({ ...formulaire, color: couleur })}
                                    style={{
                                        width: 28, height: 28, borderRadius: '50%', background: couleur, border: 'none', cursor: 'pointer',
                                        outline: formulaire.color === couleur ? `3px solid ${couleur}` : '2px solid transparent',
                                        outlineOffset: formulaire.color === couleur ? 2 : 0,
                                        transition: 'all 0.2s',
                                        transform: formulaire.color === couleur ? 'scale(1.15)' : 'scale(1)'
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    <div>
                        <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8, display: 'block', fontWeight: 500 }}>Icône</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {ICONES_DISPONIBLES.map(icone => (
                                <button key={icone} type="button" onClick={() => setFormulaire({ ...formulaire, icon: icone })}
                                    style={{
                                        width: 36, height: 36, borderRadius: 8, fontSize: 18, cursor: 'pointer', border: 'none',
                                        background: formulaire.icon === icone ? `${formulaire.color}30` : 'rgba(255,255,255,0.05)',
                                        outline: formulaire.icon === icone ? `1px solid ${formulaire.color}` : 'none',
                                        transition: 'all 0.15s'
                                    }}>
                                    {icone}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                        <button type="button" className="bouton-discret" style={{ flex: 1 }} onClick={onFermer}>Annuler</button>
                        <button id="cat-valider" type="submit" className="bouton-primaire" style={{ flex: 2 }} disabled={chargement}>
                            {chargement ? 'Sauvegarde...' : (categorie ? 'Modifier' : 'Créer')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function PageCategories() {
    const [categories, setCategories] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [modal, setModal] = useState(null);
    const [filtreType, setFiltreType] = useState('tout');

    const chargerCategories = async () => {
        setChargement(true);
        try {
            const res = await api.get('/categories');
            setCategories(res.data);
        } finally {
            setChargement(false);
        }
    };

    useEffect(() => { chargerCategories(); }, []);

    const gererSuppression = async (cat) => {
        if (!confirm(`Supprimer la catégorie "${cat.name}" ?`)) return;
        try {
            await api.delete(`/categories/${cat.id}`);
            toast.success('Catégorie supprimée.');
            chargerCategories();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Impossible de supprimer cette catégorie.');
        }
    };

    const categoriesFiltrees = filtreType === 'tout' ? categories : categories.filter(c => c.type === filtreType);
    const nbRevenus = categories.filter(c => c.type === 'income').length;
    const nbDepenses = categories.filter(c => c.type === 'expense').length;

    return (
        <div className="contenu-principal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 800, color: '#e2e8f0' }}>Catégories</h1>
                    <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>
                        {nbRevenus} revenu{nbRevenus !== 1 ? 's' : ''} • {nbDepenses} dépense{nbDepenses !== 1 ? 's' : ''}
                    </p>
                </div>
                <button id="ouvrir-ajout-categorie" className="bouton-primaire" style={{ display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => setModal('creer')}>
                    <Plus size={18} /> Créer
                </button>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                {[['tout', 'Toutes'], ['income', 'Revenus'], ['expense', 'Dépenses']].map(([valeur, etiquette]) => (
                    <button key={valeur} onClick={() => setFiltreType(valeur)}
                        style={{
                            padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer',
                            border: filtreType === valeur ? 'none' : '1px solid rgba(255,255,255,0.08)',
                            background: filtreType === valeur ? '#6366f1' : 'rgba(255,255,255,0.04)',
                            color: filtreType === valeur ? 'white' : '#94a3b8',
                            boxShadow: filtreType === valeur ? '0 4px 12px rgba(99,102,241,0.4)' : 'none',
                            transition: 'all 0.2s'
                        }}>
                        {etiquette}
                    </button>
                ))}
            </div>

            {chargement ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
                    {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="squelette" style={{ height: 90, borderRadius: 14 }} />)}
                </div>
            ) : categoriesFiltrees.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#475569' }}>
                    <p style={{ fontSize: 40, marginBottom: 12 }}>🗂️</p>
                    <p style={{ fontWeight: 600, color: '#64748b', marginBottom: 8 }}>Aucune catégorie</p>
                    <button className="bouton-primaire" onClick={() => setModal('creer')}>Créer la première</button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
                    {categoriesFiltrees.map(cat => (
                        <div key={cat.id} className="carte-stat carte-survol anime-apparition" style={{ padding: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{
                                        width: 44, height: 44, borderRadius: 12, fontSize: 20,
                                        background: `${cat.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        flexShrink: 0, boxShadow: `0 4px 12px ${cat.color}30`
                                    }}>
                                        {cat.icon || '📂'}
                                    </div>
                                    <div>
                                        <p style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0' }}>{cat.name}</p>
                                        <span
                                            style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, fontWeight: 600, display: 'inline-block', marginTop: 2 }}
                                            className={cat.type === 'income' ? 'badge-revenu' : 'badge-depense'}
                                        >
                                            {cat.type === 'income' ? 'Revenu' : 'Dépense'}
                                        </span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 5 }}>
                                    <button className="bouton-discret" style={{ padding: '5px 7px' }} onClick={() => setModal(cat)}>
                                        <Edit2 size={13} />
                                    </button>
                                    <button className="bouton-danger" style={{ padding: '5px 7px' }} onClick={() => gererSuppression(cat)}>
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                            <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                                <p style={{ fontSize: 11, color: '#64748b' }}>
                                    {cat.transactionCount} transaction{cat.transactionCount !== 1 ? 's' : ''}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {modal && (
                <ModalCategorie
                    categorie={modal === 'creer' ? null : modal}
                    onFermer={() => setModal(null)}
                    onSauvegarder={() => { setModal(null); chargerCategories(); }}
                />
            )}
        </div>
    );
}
