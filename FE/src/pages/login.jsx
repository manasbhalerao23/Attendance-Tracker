import { useEffect, useState } from 'react';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Check, Eye, EyeOff, GraduationCap, KeyRound, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { BASE_URL } from '../Utilities/constant';
import { addItem } from '../Utilities/cartSlice';

const teacherDomains = ['gmail.com', 'gmail.co.in', 'yahoo.com', 'yahoo.co.in'];
const branches = ['CSA', 'CSB', 'ITA', 'ITB', 'ETCA', 'ETCB', 'EI', 'MECH', 'CIVIL'];

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isSignIn, setIsSignIn] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [rollno, setRollno] = useState('');
  const [year, setYear] = useState('');
  const [branch, setBranch] = useState('');
  const [code, setCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const domain = email.trim().toLowerCase().split('@')[1] || '';
  const role = domain === 'ietdavv.edu.in' ? 'student' : teacherDomains.includes(domain) ? 'teacher' : '';

  useEffect(() => { setError(''); setMessage(''); }, [isSignIn]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      if (!role) throw new Error('Use your institute email for a student account, or Gmail/Yahoo for a teacher account.');
      if (isSignIn && role === 'student') {
        const res = await axios.post(`${BASE_URL}/user/signin/student/api`, { email, password }, { withCredentials: true });
        const data = res?.data?.message || {};
        dispatch(addItem({ name: data.name, email: data.email, rollno: data.roll_no, section: data.section_id, student_Id: data.student_id, year: data.year, role: data.role }));
        navigate('/studhome'); return;
      }
      if (isSignIn && role === 'teacher') {
        const res = await axios.post(`${BASE_URL}/user/signin/teacher/api`, { email, password }, { withCredentials: true });
        const data = res?.data?.message || {};
        dispatch(addItem({ name: data.faculty_name, email: data.email, faculty_id: data.faculty_id, role: data.role }));
        navigate('/teachhome'); return;
      }
      if (role === 'student') {
        await axios.post(`${BASE_URL}/user/signup/student/api`, { email, password, name, sec: branch, roll_no: rollno, year }, { withCredentials: true });
      } else {
        await axios.post(`${BASE_URL}/user/signup/teacher/api`, { email, password, name, code }, { withCredentials: true });
      }
      setMessage('Account created. Sign in to continue.');
      setIsSignIn(true);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || err.message || 'We couldn’t complete that request. Please try again.');
    } finally { setBusy(false); }
  };

  const switchMode = () => { setIsSignIn((value) => !value); setError(''); setMessage(''); };

  return <div className="auth-page login-page">
    <section className="auth-copy login-intro">
      <button className="brand" onClick={() => navigate('/')}><span className="brand-icon"><BookOpenCheck size={21}/></span>AttTrack</button>
      <div className="login-kicker"><span className="login-kicker-dot"/> STUDENT ATTENDANCE, SIMPLIFIED</div>
      <h1>Your class.<br/><span>All accounted for.</span></h1>
      <p>One easy place to check in, follow your attendance, and keep class records moving.</p>
      <div className="login-benefits"><div><span><Check size={15}/></span>Fast class check-ins</div><div><span><Check size={15}/></span>Attendance progress at a glance</div><div><span><Check size={15}/></span>Tools for students and teachers</div></div>
      <div className="login-campus-card"><div className="login-campus-icon"><GraduationCap size={20}/></div><div><strong>Welcome to your campus hub</strong><small>Your attendance tools, all in one place.</small></div><ShieldCheck size={18} className="login-shield"/></div>
    </section>

    <section className="auth-card login-card">
      <div className="login-card-top"><div className="login-card-icon"><KeyRound size={20}/></div><div className="login-mode-label">{isSignIn ? 'YOUR ATTTRACK ACCOUNT' : 'GET STARTED'}</div></div>
      <h2>{isSignIn ? 'Welcome back' : 'Create your account'}</h2>
      <p className="login-subtitle">{isSignIn ? 'Sign in to pick up where you left off.' : 'A couple of details and you’re ready to go.'}</p>

      <div className="login-mode-switch" role="group" aria-label="Account access mode"><button type="button" className={isSignIn ? 'active' : ''} onClick={() => isSignIn || switchMode()}>Sign in</button><button type="button" className={!isSignIn ? 'active' : ''} onClick={() => !isSignIn || switchMode()}>Create account</button></div>

      <form className="login-form" onSubmit={handleSubmit}>
        {!isSignIn && <div className="login-field"><label htmlFor="name">Full name</label><div className="login-input-wrap"><UserRound size={17}/><input id="name" type="text" autoComplete="name" required value={name} onChange={e => setName(e.target.value)} placeholder="Your name"/></div></div>}
        <div className="login-field"><label htmlFor="email">Email address</label><div className="login-input-wrap"><Mail size={17}/><input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@school.edu"/></div><small>Students use institute email · Teachers use Gmail or Yahoo</small></div>
        {email.includes('@') && <div className={`login-role-hint ${role ? 'recognized' : 'unrecognized'}`}><span className="login-role-symbol">{role ? (role === 'student' ? <GraduationCap size={15}/> : <ShieldCheck size={15}/>) : <Mail size={15}/>}</span>{role ? `${role === 'student' ? 'Student' : 'Teacher'} account detected` : 'Email domain not recognized yet'}</div>}
        <div className="login-field"><label htmlFor="password">Password</label><div className="login-input-wrap"><KeyRound size={17}/><input id="password" type={showPassword ? 'text' : 'password'} autoComplete={isSignIn ? 'current-password' : 'new-password'} required minLength={6} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters"/><button type="button" className="login-eye" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>{!isSignIn && <div className="login-password-meter"><span className={password.length >= 6 ? 'filled' : ''}/><span className={password.length >= 10 ? 'filled' : ''}/><span className={password.length >= 14 ? 'filled' : ''}/><small>{password.length < 6 ? 'Use at least 6 characters' : password.length < 10 ? 'Good start' : 'Strong password'}</small></div>}</div>
        {!isSignIn && role === 'student' && <div className="login-extra-grid"><div className="login-field"><label htmlFor="rollno">Roll number</label><input className="login-plain-input" id="rollno" required value={rollno} onChange={e => setRollno(e.target.value)} placeholder="e.g. 24001"/></div><div className="login-field"><label htmlFor="year">Year</label><select className="login-plain-input" id="year" required value={year} onChange={e => setYear(e.target.value)}><option value="">Select year</option>{[1,2,3,4].map(v => <option key={v} value={v}>{v}{v===1?'st':v===2?'nd':v===3?'rd':'th'} year</option>)}</select></div><div className="login-field login-span"><label htmlFor="branch">Section</label><select className="login-plain-input" id="branch" required value={branch} onChange={e => setBranch(e.target.value)}><option value="">Select section</option>{branches.map(v => <option key={v}>{v}</option>)}</select></div></div>}
        {!isSignIn && role === 'teacher' && <div className="login-field"><label htmlFor="invite-code">Teacher invitation code</label><div className="login-input-wrap"><ShieldCheck size={17}/><input id="invite-code" required value={code} onChange={e => setCode(e.target.value)} placeholder="Enter your invitation code"/></div></div>}
        {error && <div className="login-message error" role="alert">{error}</div>}{message && <div className="login-message success" role="status"><Check size={16}/>{message}</div>}
        <button className="login-submit" type="submit" disabled={busy}>{busy ? <><span className="login-spinner"/> {isSignIn ? 'Signing you in…' : 'Creating account…'}</> : <>{isSignIn ? 'Sign in to AttTrack' : 'Create my account'} <ArrowRight size={17}/></>}</button>
      </form>
      <div className="login-card-footer"><ShieldCheck size={15}/> Your account details stay private and secure.</div>
      <button type="button" className="login-home-link" onClick={() => navigate('/')}>← Back to home</button>
    </section>
  </div>;
}

export default Login;
