import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wallet, Mail, Lock, User, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PageInscription() {
    const [formulaire, setFormulaire] = useState({ prenom: '', nom: '', email: '', motDePasse: '', confirmation: '' });
    const [afficherMotDePasse, setAfficherMotDePasse] = useState(false);
    const [chargement, setChargement] = useState(false);
    const [erreur, setErreur] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const verifierMotDePasse = (mdp) => ({
        longueur: mdp.length >= 8,
        majuscule: /[A-Z]/.test(mdp),
        chiffre: /[0-9]/.test(mdp),
    });

    const verifications = verifierMotDePasse(formulaire.motDePasse);

    const gererSoumission = async (e) => {
        e.preventDefault();
        setErreur('');
        if (!formulaire.prenom || !formulaire.nom || !formulaire.email || !formulaire.motDePasse) {
            setErreur('Veuillez remplir tous les champs.');
            return;
        }
        if (formulaire.motDePasse !== formulaire.confirmation) {
            setErreur('Les mots de passe ne correspondent pas.');
            return;
        }
        if (!verifications.longueur) {
            setErreur('Le mot de passe doit contenir au moins 8 caractères.');
            return;
        }
        setChargement(true);
        try {
            await register(formulaire.email, formulaire.motDePasse, formulaire.prenom, formulaire.nom);
            toast.success('Inscription réussie ! Vous pouvez vous connecter.');
            navigate('/login');
        } catch (err) {
            setErreur(err.response?.data?.message || 'Une erreur est survenue.');
        } finally {
            setChargement(false);
        }
    };

    const VerificationMdp = ({ ok, etiquette }) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: ok ? '#22c55e' : '#475569' }}>
            <CheckCircle size={12} style={{ opacity: ok ? 1 : 0.3 }} />
            {etiquette}
        </div>
    );

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'radial-gradient(ellipse at top, #1e1b4b 0%, #0f0f1a 60%)',
            padding: 20
        }}>
            <div style={{ width: '100%', maxWidth: 460 }} className="anime-apparition">
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{
                        width: 56, height: 56, borderRadius: 16,
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 12px', boxShadow: '0 8px 32px rgba(99,102,241,0.5)'
                    }}>
                        <Wallet size={28} color="white" />
                    </div>
                    <h1 style={{ fontSize: 24, fontWeight: 800, color: '#e2e8f0' }}>Créer un compte</h1>
                    <p style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Commencez à gérer vos finances</p>
                </div>

                <div className="verre" style={{ borderRadius: 20, padding: 28 }}>
                    {erreur && (
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: 8,
                            padding: '10px 14px', borderRadius: 10, marginBottom: 16,
                            background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)',
                            color: '#f87171', fontSize: 13
                        }}>
                            <AlertCircle size={16} style={{ flexShrink: 0 }} />
                            {erreur}
                        </div>
                    )}

                    <form onSubmit={gererSoumission} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <div>
                                <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Prénom</label>
                                <div style={{ position: 'relative' }}>
                                    <User size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                                    <input
                                        id="inscription-prenom"
                                        type="text"
                                        className="champ-sombre"
                                        style={{ paddingLeft: 34, fontSize: 13 }}
                                        placeholder="Marie"
                                        value={formulaire.prenom}
                                        onChange={e => setFormulaire({ ...formulaire, prenom: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Nom</label>
                                <div style={{ position: 'relative' }}>
                                    <User size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                                    <input
                                        id="inscription-nom"
                                        type="text"
                                        className="champ-sombre"
                                        style={{ paddingLeft: 34, fontSize: 13 }}
                                        placeholder="Dupont"
                                        value={formulaire.nom}
                                        onChange={e => setFormulaire({ ...formulaire, nom: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Email</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                                <input
                                    id="inscription-email"
                                    type="email"
                                    className="champ-sombre"
                                    style={{ paddingLeft: 34, fontSize: 13 }}
                                    placeholder="votre@email.fr"
                                    value={formulaire.email}
                                    onChange={e => setFormulaire({ ...formulaire, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Mot de passe</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                                <input
                                    id="inscription-motdepasse"
                                    type={afficherMotDePasse ? 'text' : 'password'}
                                    className="champ-sombre"
                                    style={{ paddingLeft: 34, paddingRight: 40, fontSize: 13 }}
                                    placeholder="••••••••"
                                    value={formulaire.motDePasse}
                                    onChange={e => setFormulaire({ ...formulaire, motDePasse: e.target.value })}
                                />
                                <button
                                    type="button"
                                    onClick={() => setAfficherMotDePasse(!afficherMotDePasse)}
                                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 0 }}
                                >
                                    {afficherMotDePasse ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                            </div>
                            {formulaire.motDePasse && (
                                <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
                                    <VerificationMdp ok={verifications.longueur} etiquette="8+ caractères" />
                                    <VerificationMdp ok={verifications.majuscule} etiquette="Majuscule" />
                                    <VerificationMdp ok={verifications.chiffre} etiquette="Chiffre" />
                                </div>
                            )}
                        </div>

                        <div>
                            <label style={{ fontSize: 12, color: '#94a3b8', marginBottom: 5, display: 'block', fontWeight: 500 }}>Confirmer le mot de passe</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={14} style={{
                                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                                    color: formulaire.confirmation && formulaire.confirmation === formulaire.motDePasse ? '#22c55e' : '#475569'
                                }} />
                                <input
                                    id="inscription-confirmation"
                                    type="password"
                                    className="champ-sombre"
                                    style={{
                                        paddingLeft: 34, fontSize: 13,
                                        borderColor: formulaire.confirmation && formulaire.confirmation !== formulaire.motDePasse ? 'rgba(239,68,68,0.5)' : ''
                                    }}
                                    placeholder="••••••••"
                                    value={formulaire.confirmation}
                                    onChange={e => setFormulaire({ ...formulaire, confirmation: e.target.value })}
                                />
                            </div>
                        </div>

                        <button
                            id="inscription-valider"
                            type="submit"
                            className="bouton-primaire"
                            style={{ width: '100%', padding: '12px', fontSize: 14, marginTop: 4 }}
                            disabled={chargement}
                        >
                            {chargement ? 'Inscription...' : 'Créer mon compte'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#64748b' }}>
                        Déjà un compte ?{' '}
                        <Link to="/login" style={{ color: '#818cf8', fontWeight: 600, textDecoration: 'none' }}>
                            Se connecter
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
