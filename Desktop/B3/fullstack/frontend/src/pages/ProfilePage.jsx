import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { User, Mail, Lock, Save, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function PageProfil() {
    const { user, updateUser } = useAuth();
    const [formulaire, setFormulaire] = useState({ firstName: user?.firstName || '', lastName: user?.lastName || '' });
    const [formulaireMdp, setFormulaireMdp] = useState({ nouveauMdp: '', confirmation: '' });
    const [chargement, setChargement] = useState(false);
    const [chargementMdp, setChargementMdp] = useState(false);
    const [erreur, setErreur] = useState('');

    const sauvegarderProfil = async (e) => {
        e.preventDefault();
        setErreur('');
        if (!formulaire.firstName.trim() || !formulaire.lastName.trim()) {
            setErreur('Le prénom et le nom sont requis.');
            return;
        }
        setChargement(true);
        try {
            const res = await api.put('/me', formulaire);
            updateUser(res.data.user);
            toast.success('Profil mis à jour !');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors de la mise à jour.');
        } finally {
            setChargement(false);
        }
    };

    const sauvegarderMotDePasse = async (e) => {
        e.preventDefault();
        if (formulaireMdp.nouveauMdp.length < 8) {
            toast.error('Le mot de passe doit contenir au moins 8 caractères.');
            return;
        }
        if (formulaireMdp.nouveauMdp !== formulaireMdp.confirmation) {
            toast.error('Les mots de passe ne correspondent pas.');
            return;
        }
        setChargementMdp(true);
        try {
            await api.put('/me', { newPassword: formulaireMdp.nouveauMdp });
            setFormulaireMdp({ nouveauMdp: '', confirmation: '' });
            toast.success('Mot de passe modifié !');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur.');
        } finally {
            setChargementMdp(false);
        }
    };

    return (
        <div className="contenu-principal" style={{ maxWidth: 640 }}>
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 22, fontWeight: 800, color: '#e2e8f0' }}>Mon profil</h1>
                <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>Gérez vos informations personnelles</p>
            </div>

            <div className="carte-stat anime-apparition" style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20, padding: 24 }}>
                <div style={{
                    width: 72, height: 72, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #6366f1, #ec4899)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 28, fontWeight: 800, color: 'white', flexShrink: 0,
                    boxShadow: '0 8px 24px rgba(99,102,241,0.4)'
                }}>
                    {user?.firstName?.[0]?.toUpperCase()}{user?.lastName?.[0]?.toUpperCase()}
                </div>
                <div>
                    <h2 style={{ fontSize: 20, fontWeight: 700, color: '#e2e8f0' }}>
                        {user?.firstName} {user?.lastName}
                    </h2>
                    <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>{user?.email}</p>
                    <p style={{ color: '#475569', fontSize: 12, marginTop: 4 }}>
                        Membre depuis {user?.createdAt ? format(new Date(user.createdAt), 'MMMM yyyy', { locale: fr }) : '—'}
                    </p>
                </div>
            </div>

            <div className="carte-stat anime-apparition" style={{ marginBottom: 20, padding: 24 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <User size={18} /> Informations personnelles
                </h3>

                {erreur && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, marginBottom: 16, background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', fontSize: 13 }}>
                        <AlertCircle size={16} />
                        {erreur}
                    </div>
                )}

                <form onSubmit={sauvegarderProfil} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                        <div>
                            <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Prénom</label>
                            <input
                                id="profil-prenom"
                                type="text"
                                className="champ-sombre" style={{ fontSize: 13 }}
                                value={formulaire.firstName}
                                onChange={e => setFormulaire({ ...formulaire, firstName: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Nom</label>
                            <input
                                id="profil-nom"
                                type="text"
                                className="champ-sombre" style={{ fontSize: 13 }}
                                value={formulaire.lastName}
                                onChange={e => setFormulaire({ ...formulaire, lastName: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Email</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                            <input
                                type="email"
                                className="champ-sombre" style={{ paddingLeft: 36, fontSize: 13, opacity: 0.6 }}
                                value={user?.email || ''}
                                disabled
                            />
                        </div>
                        <p style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>L'email ne peut pas être modifié.</p>
                    </div>

                    <button id="profil-enregistrer" type="submit" className="bouton-primaire" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 }} disabled={chargement}>
                        <Save size={16} />
                        {chargement ? 'Sauvegarde...' : 'Enregistrer'}
                    </button>
                </form>
            </div>

            <div className="carte-stat anime-apparition" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Lock size={18} /> Changer le mot de passe
                </h3>

                <form onSubmit={sauvegarderMotDePasse} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                        <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Nouveau mot de passe</label>
                        <input
                            id="profil-nouveau-mdp"
                            type="password"
                            className="champ-sombre" style={{ fontSize: 13 }}
                            placeholder="••••••••"
                            value={formulaireMdp.nouveauMdp}
                            onChange={e => setFormulaireMdp({ ...formulaireMdp, nouveauMdp: e.target.value })}
                        />
                    </div>
                    <div>
                        <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Confirmer</label>
                        <input
                            id="profil-confirmation-mdp"
                            type="password"
                            className="champ-sombre"
                            style={{
                                fontSize: 13,
                                borderColor: formulaireMdp.confirmation && formulaireMdp.confirmation !== formulaireMdp.nouveauMdp ? 'rgba(239,68,68,0.5)' : ''
                            }}
                            placeholder="••••••••"
                            value={formulaireMdp.confirmation}
                            onChange={e => setFormulaireMdp({ ...formulaireMdp, confirmation: e.target.value })}
                        />
                    </div>
                    <button id="profil-changer-mdp" type="submit" className="bouton-discret" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} disabled={chargementMdp}>
                        <Lock size={15} />
                        {chargementMdp ? 'Modification...' : 'Changer le mot de passe'}
                    </button>
                </form>
            </div>
        </div>
    );
}
