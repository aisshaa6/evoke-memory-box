import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import EvokeLogo from '../components/EvokeLogo';
import { Mail, Lock, User, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { LANGUAGES } from '../lib/themes';
import { authErrorKey } from '../lib/authErrors';
import './Auth.css';

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    // Notice holds i18n keys, not text, so it re-translates if the language changes
    // while it is visible. type: 'error' | 'success'
    const [notice, setNotice] = useState(null);
    const noticeRef = useRef(null);
    const [isLoading, setIsLoading] = useState(false);
    
    const { login, signup } = useAuth();
    const navigate = useNavigate();
    const { t, language, setLanguage } = useLanguage();

    // On small screens the notice can sit above the fold once the keyboard opens
    useEffect(() => {
        if (notice) noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, [notice]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setNotice(null);
        setIsLoading(true);

        try {
            if (isLogin) {
                await login(email, password);
            } else {
                if (!name.trim()) {
                    setNotice({ type: 'error', title: 'auth.signupErrorTitle', reason: 'auth.errorName' });
                    return;
                }
                if (password !== passwordConfirm) {
                    setNotice({ type: 'error', title: 'auth.signupErrorTitle', reason: 'auth.errorPassword' });
                    return;
                }
                await signup(name, email, password);
            }
            navigate('/home');
        } catch (err) {
            if (err.code === 'CONFIRM_EMAIL') {
                setNotice({ type: 'success', reason: 'auth.confirmEmail' });
                setIsLogin(true);
            } else {
                if (import.meta.env.DEV) console.warn('[auth]', err);
                setNotice({
                    type: 'error',
                    title: isLogin ? 'auth.errorTitle' : 'auth.signupErrorTitle',
                    reason: `auth.errors.${authErrorKey(err)}`,
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        setNotice(null);
        setName('');
        setEmail('');
        setPassword('');
        setPasswordConfirm('');
        setShowPassword(false);
    };

    return (
        <div className="auth-container">
            {/* Ambient Background */}
            <div className="auth-ambient-bg"></div>
            
            <div className={`auth-split-card glass-card ${!isLogin ? 'signup-mode' : ''}`}>
                {/* Left Side: 3D Illustration */}
                <div className="auth-illustration">
                    <img src="/auth_illustration.png" alt="Evoke Login" className={`illus-img ${!isLogin ? 'fade-out' : 'fade-in'}`} />
                    <img src="/auth_illustration_signup.png" alt="Evoke Signup" className={`illus-img ${!isLogin ? 'fade-in' : 'fade-out'}`} />
                    <div className="auth-illus-overlay">
                        <h2>{isLogin ? t('auth.livingMemories') : t('auth.newBeginning')}</h2>
                        <p>{isLogin ? t('auth.pastTraces') : t('auth.protectMemories')}</p>
                    </div>
                </div>

                {/* Right Side: Form */}
                <div className="auth-form-side">
                    {/* Language is chosen before sign-in, so it stays visible here (inline, not a floating button) */}
                    <div className="auth-lang-row" role="radiogroup" aria-label={t('settings.language')}>
                        {LANGUAGES.map(l => (
                            <button
                                key={l.id}
                                type="button"
                                role="radio"
                                aria-checked={language === l.id}
                                className={`auth-lang-pill ${language === l.id ? 'active' : ''}`}
                                onClick={() => setLanguage(l.id)}
                            >
                                {l.id.toUpperCase()}
                            </button>
                        ))}
                    </div>
                    <div className="auth-header text-center mb-4">
                        <div className="auth-logo">
                            <EvokeLogo size={60} className="text-gradient" />
                        </div>
                        <h2>{isLogin ? t('auth.welcomeBack') : t('auth.joinUs')}</h2>
                        <p className="text-secondary">
                            {isLogin ? t('auth.loginDesc') : t('auth.signupDesc')}
                        </p>
                    </div>

                {notice && (
                    <div
                        ref={noticeRef}
                        className={`auth-notice auth-notice--${notice.type}`}
                        role={notice.type === 'error' ? 'alert' : 'status'}
                    >
                        <span className="auth-notice-icon" aria-hidden="true">
                            {notice.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
                        </span>
                        <div className="auth-notice-body">
                            {notice.title && <strong className="auth-notice-title">{t(notice.title)}</strong>}
                            <span className="auth-notice-reason">{t(notice.reason)}</span>
                        </div>
                        <button
                            type="button"
                            className="auth-notice-close"
                            onClick={() => setNotice(null)}
                            aria-label={t('settings.close')}
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form">
                    {!isLogin && (
                        <div className="input-group">
                            <span className="input-icon"><User size={18} /></span>
                            <input 
                                type="text" 
                                placeholder={t('auth.fullNamePlaceholder')} 
                                className="auth-input"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required={!isLogin}
                            />
                        </div>
                    )}
                    
                    <div className="input-group">
                        <span className="input-icon"><Mail size={18} /></span>
                        <input 
                            type="email" 
                            placeholder={t('auth.emailPlaceholder')} 
                            className="auth-input"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div className="input-group">
                        <span className="input-icon"><Lock size={18} /></span>
                        <input 
                            type={showPassword ? "text" : "password"} 
                            placeholder={t('auth.passwordPlaceholder')} 
                            className="auth-input pr-5"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />
                        <button 
                            type="button" 
                            className="toggle-password-btn"
                            onClick={() => setShowPassword(!showPassword)}
                            tabIndex="-1"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    {!isLogin && (
                        <div className="input-group">
                            <span className="input-icon"><Lock size={18} /></span>
                            <input 
                                type={showPassword ? "text" : "password"} 
                                placeholder={t('auth.confirmPasswordPlaceholder')} 
                                className="auth-input pr-5"
                                value={passwordConfirm}
                                onChange={e => setPasswordConfirm(e.target.value)}
                                required={!isLogin}
                            />
                            <button 
                                type="button" 
                                className="toggle-password-btn"
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex="-1"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    )}

                    <button type="submit" className="btn-gradient auth-submit-btn" disabled={isLoading}>
                        {isLoading ? (
                            <span className="auth-loading-spinner" />
                        ) : (
                            <>
                                {isLogin ? t('auth.login') : t('auth.signup')}
                                <ArrowRight size={18} style={{ marginLeft: '8px' }} />
                            </>
                        )}
                    </button>
                </form>

                <div className="auth-footer text-center mt-4">
                    <p className="text-secondary">
                        {isLogin ? t('auth.noAccount') : t('auth.hasAccount')}
                    </p>
                    <button className="auth-toggle-btn" onClick={toggleMode} type="button">
                        {isLogin ? t('auth.createAccount') : t('auth.loginHere')}
                    </button>
                </div>
                </div>
            </div>
        </div>
    );
}
