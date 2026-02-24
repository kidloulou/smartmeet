import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wallet, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PageConnexion() {
    const [formulaire, setFormulaire] = useState({ email: '', motDePasse: '' });
    const [afficherMotDePasse, setAfficherMotDePasse] = useState(false);
    const [chargement, setChargement] = useState(false);
    const [erreur, setErreur] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const gererSoumission = async (e) => {
        e.preventDefault();
        setErreur('');
        if (!formulaire.email || !formulaire.motDePasse) {
            setErreur('Veuillez remplir tous les champs.');
            return;
        }
        setChargement(true);
        try {
            await login(formulaire.email, formulaire.motDePasse);
            toast.success('Connexion réussie !');
            navigate('/dashboard');
        } catch (err) {
            setErreur(err.response?.data?.message || 'Email ou mot de passe incorrect.');
        } finally {
            setChargement(false);
        }
    };

    const remplirDemo = () => {
        setFormulaire({ email: 'demo@budget.fr', motDePasse: 'password123' });
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'radial-gradient(ellipse at top, #1e1b4b 0%, #0f0f1a 60%)',
            padding: 20
        }}>
            <div style={{
                position: 'fixed', top: -200, right: -200, width: 500, height: 500,
                borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
                pointerEvents: 'none'
            }} />
            <div style={{
                position: 'fixed', bottom: -200, left: -200, width: 500, height: 500,
                borderRadius: '50%', background: 'radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%)',
                pointerEvents: 'none'
            }} />

            <div style={{ width: '100%', maxWidth: 420 }} className="anime-apparition">
                <div style={{ textAlign: 'center', marginBottom: 40 }}>
                    <div style={{
                        width: 64, height: 64, borderRadius: 18,
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 16px', boxShadow: '0 8px 32px rgba(99,102,241,0.5)'
                    }}>
                        <Wallet size={32} color="white" />
                    </div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, color: '#e2e8f0', marginBottom: 6 }}>BudgetApp</h1>
                    <p style={{ color: '#64748b', fontSize: 14 }}>Gérez vos finances intelligemment</p>
                </div>

                <div className="verre" style={{ borderRadius: 20, padding: 32 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 700, color: '#e2e8f0', marginBottom: 24 }}>Connexion</h2>

                    <button
                        onClick={remplirDemo}
                        style={{
                            width: '100%', padding: '10px', borderRadius: 10, marginBottom: 20,
                            background: 'rgba(99,102,241,0.1)', border: '1px dashed rgba(99,102,241,0.4)',
                            color: '#818cf8', fontSize: 13, cursor: 'pointer', fontWeight: 500, transition: 'all 0.2s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.18)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(99,102,241,0.1)'}
                    >
                        🎯 Connexion rapide avec le compte démo
                    </button>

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

                    <form onSubmit={gererSoumission} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                            <label style={{ fontSize: 13, color: '#94a3b8', marginBottom: 6, display: 'block', fontWeight: 500 }}>
                                Email
                            </label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                                <input
                                    id="connexion-email"
                                    type="email"
                                    className="champ-sombre"
                                    style={{ paddingLeft: 38 }}
                                    placeholder="votre@email.fr"
                                    value={formulaire.email}
                                    onChange={e => setFormulaire({ ...formulaire, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ fontSize: 13, color: '#94a3b8', marginBottom: 6, display: 'block', fontWeight: 500 }}>
                                Mot de passe
                            </label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                                <input
                                    id="connexion-motdepasse"
                                    type={afficherMotDePasse ? 'text' : 'password'}
                                    className="champ-sombre"
                                    style={{ paddingLeft: 38, paddingRight: 40 }}
                                    placeholder="••••••••"
                                    value={formulaire.motDePasse}
                                    onChange={e => setFormulaire({ ...formulaire, motDePasse: e.target.value })}
                                />
                                <button
                                    type="button"
                                    onClick={() => setAfficherMotDePasse(!afficherMotDePasse)}
                                    style={{
                                        position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                                        background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 0
                                    }}
                                >
                                    {afficherMotDePasse ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            id="connexion-valider"
                            type="submit"
                            className="bouton-primaire"
                            style={{ width: '100%', padding: '12px', fontSize: 15, marginTop: 4 }}
                            disabled={chargement}
                        >
                            {chargement ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                    <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'rotation 0.8s linear infinite' }} />
                                    Connexion...
                                </span>
                            ) : 'Se connecter'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: '#64748b' }}>
                        Pas encore de compte ?{' '}
                        <Link to="/register" style={{ color: '#818cf8', fontWeight: 600, textDecoration: 'none' }}>
                            S'inscrire
                        </Link>
                    </p>
                </div>
            </div>
            <style>{`@keyframes rotation { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
