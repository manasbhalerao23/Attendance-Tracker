import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Activity, ArrowRight, BookOpen, CalendarDays, CheckCircle2, ClipboardCheck, Clock3, LogOut, UserRound } from 'lucide-react';
import { BASE_URL } from '../../Utilities/constant';

export default function Studhome() {
  const user = useSelector((state) => state.cart);
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.student_Id) { setLoading(false); return; }
    axios.get(`${BASE_URL}/student/recentAttendance/${user.student_Id}`, { withCredentials: true })
      .then((res) => setRecords(Array.isArray(res?.data?.message) ? res.data.message : []))
      .catch(() => setError('We couldn’t load your recent attendance. Please refresh to try again.'))
      .finally(() => setLoading(false));
  }, [user?.student_Id]);

  const present = records.filter((item) => item.status === 'P').length;
  const rate = records.length ? Math.round((present / records.length) * 100) : null;
  const logout = async () => { try { await axios.post(`${BASE_URL}/user/signin/logout`, {}, { withCredentials: true }); } finally { navigate('/login'); } };

  return <div className="app-page">
    <header className="topbar"><button className="brand" onClick={() => navigate('/studhome')}><span className="brand-icon"><ClipboardCheck size={21}/></span>AttTrack</button><div className="top-actions"><span className="avatar">{user?.name?.[0] || 'S'}</span><span className="hide-mobile" style={{fontWeight:700}}>{user?.name || 'Student'}</span><button className="btn btn-quiet" onClick={logout}><LogOut size={16}/> <span className="hide-mobile">Sign out</span></button></div></header>
    <main className="main-wrap">
      <div style={{marginBottom:26}}><div className="eyebrow">Student workspace · {new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</div><h1 className="page-title">Good to see you, {user?.name?.split(' ')[0] || 'there'} 👋</h1><p className="muted" style={{margin:0}}>Keep an eye on your classes and attendance progress.</p></div>
      <section className="hero-panel" style={{marginBottom:20}}><div style={{position:'relative',zIndex:1,maxWidth:600}}><div className="eyebrow" style={{color:'#dce4ff'}}>READY FOR CLASS?</div><h2>Make today count.</h2><p>Mark your attendance with the class code, or review your attendance record by subject.</p><div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:22}}><button className="btn" style={{background:'#fff',color:'#415ec9'}} onClick={()=>navigate('/markattend')}><ClipboardCheck size={17}/>Mark attendance <ArrowRight size={16}/></button><button className="btn" style={{background:'#ffffff20',color:'#fff',border:'1px solid #ffffff50'}} onClick={()=>navigate('/checkattend')}>View my record</button></div></div></section>
      <section className="grid stat-grid" style={{marginBottom:20}}><div className="card stat"><div className="stat-icon"><Activity size={21}/></div><div><div className="stat-value">{rate === null ? '—' : `${rate}%`}</div><div className="stat-label">Attendance in recent classes</div></div></div><div className="card stat"><div className="stat-icon" style={{background:'#eaf8ef',color:'#298a55'}}><CheckCircle2 size={21}/></div><div><div className="stat-value">{present}</div><div className="stat-label">Classes attended recently</div></div></div><div className="card stat"><div className="stat-icon" style={{background:'#fff4e3',color:'#b78324'}}><CalendarDays size={21}/></div><div><div className="stat-value">{records.length}</div><div className="stat-label">Recent class records</div></div></div></section>
      <section className="card"><div className="card-pad" style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}}><div><h2 style={{fontSize:19,margin:'0 0 5px'}}>Recent attendance</h2><p className="muted" style={{margin:0,fontSize:13}}>Your latest class check-ins and status.</p></div><button className="btn btn-secondary" onClick={()=>navigate('/checkattend')}>Full record <ArrowRight size={16}/></button></div>
        {error ? <div className="empty-state">{error}</div> : loading ? <div className="empty-state">Loading your attendance…</div> : records.length === 0 ? <div className="empty-state"><div className="empty-icon"><BookOpen size={21}/></div><strong>No attendance records yet</strong><div style={{marginTop:5}}>Your latest classes will appear here after you check in.</div></div> : <div className="table-wrap"><table><thead><tr><th>Subject</th><th>Date & time</th><th>Status</th></tr></thead><tbody>{records.slice(0,8).map((record,index)=><tr key={record.attendance_id || `${record.created_at}-${index}`}><td style={{fontWeight:700,color:'#26334d'}}><span style={{display:'inline-flex',alignItems:'center',gap:9}}><BookOpen size={16} color="#7484c7"/>{record.subject_name || 'Class'}</span></td><td><span style={{display:'inline-flex',alignItems:'center',gap:7}}><Clock3 size={15}/>{record.created_at ? new Date(record.created_at).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}) : '—'}</span></td><td><span className={`pill ${record.status === 'P' ? 'pill-green':'pill-red'}`}>{record.status === 'P' ? 'Present':'Absent'}</span></td></tr>)}</tbody></table></div>}
      </section><div style={{display:'flex',alignItems:'center',gap:8,marginTop:17,color:'#8993a8',fontSize:12}}><UserRound size={14}/> Student ID: {user?.student_Id || '—'} <span>·</span> Year {user?.year || '—'}</div>
    </main>
  </div>;
}
