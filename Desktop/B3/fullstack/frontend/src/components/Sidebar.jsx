import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard, ArrowLeftRight, FolderOpen,
    BarChart2, User, LogOut, Wallet
} from 'lucide-react';

const elementsNavigation = [
    { vers: '/dashboard', icone: LayoutDashboard, etiquette: 'Tableau de bord' },
    { vers: '/transactions', icone: ArrowLeftRight, etiquette: 'Transactions' },
    { vers: '/categories', icone: FolderOpen, etiquette: 'Catégories' },
    { vers: '/stats', icone: BarChart2, etiquette: 'Statistiques' },
    { vers: '/profile', icone: User, etiquette: 'Mon profil' },
];

export default function BarreLaterale() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const gererDeconnexion = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className="barre-laterale">
            <div style={{ marginBottom: 32 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px' }}>
                    <div style={{
                        width: 38, height: 38, borderRadius: 10,
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 4px 15px rgba(99,102,241,0.4)'
                    }}>
                        <Wallet size={20} color="white" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f0' }}>BudgetApp</h1>
                        <p style={{ fontSize: 11, color: '#64748b' }}>Gestion financière</p>
                    </div>
                </div>
            </div>

            <nav style={{ flex: 1 }}>
                <p style={{
                    fontSize: 11, color: '#475569', fontWeight: 600,
                    padding: '0 14px', marginBottom: 8,
                    textTransform: 'uppercase', letterSpacing: '0.05em'
                }}>
                    Menu
                </p>
                {elementsNavigation.map(({ vers, icone: Icone, etiquette }) => (
                    <NavLink
                        key={vers}
                        to={vers}
                        className={({ isActive }) => `lien-navigation ${isActive ? 'active' : ''}`}
                    >
                        <Icone size={18} />
                        {etiquette}
                    </NavLink>
                ))}
            </nav>

            <div style={{
                marginTop: 'auto', padding: '14px', borderRadius: 12,
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <div style={{
                        width: 36, height: 36, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #6366f1, #ec4899)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0
                    }}>
                        {user?.firstName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase()}
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                        <p style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {user?.firstName} {user?.lastName}
                        </p>
                        <p style={{ fontSize: 11, color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {user?.email}
                        </p>
                    </div>
                </div>
                <button
                    onClick={gererDeconnexion}
                    style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        width: '100%', padding: '8px 12px', borderRadius: 8,
                        background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                        color: '#f87171', fontSize: 13, fontWeight: 500, cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                >
                    <LogOut size={15} />
                    Déconnexion
                </button>
            </div>
        </aside>
    );
}
