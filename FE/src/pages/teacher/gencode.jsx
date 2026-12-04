import axios from "axios";
import { useState } from "react";
import { BASE_URL } from "../../Utilities/constant";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ClipboardCheck, Copy, QrCode, Users, X, UserRoundX } from "lucide-react";
function GenCode() {
  const [studentNum, setStudentNum] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [subject, setSubject] = useState('');
  const [code,setCode]=useState('');
  const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [copied,setCopied]=useState(false);
  const [showCurrent,setShowCurrent]=useState(false); const [currentBusy,setCurrentBusy]=useState(false); const [currentError,setCurrentError]=useState(''); const [attendees,setAttendees]=useState([]); const [removingId,setRemovingId]=useState(null);
  const navigate = useNavigate();

  const handleGenCode = async (event) => {
    event.preventDefault(); setBusy(true);setError('');setCode('');
    try {
      // console.log("Sending Data:", {
      //   year: selectedYear,
      //   sec: selectedSection,
      //   subject: subject,
      //   num: studentNum,
      // });
      if (selectedYear && selectedSection && subject && studentNum) {
        const res = await axios.post(
          `${BASE_URL}/teacher/generateCode`,
          {
            year: selectedYear,
            sec: selectedSection,
            subject: subject,
            num: studentNum,
          },
          {
            withCredentials: true,
          }
        );
        console.log(res);
        setCode(res?.data?.code || '');
        if(!res?.data?.code) setError('The server did not return a code. Please try again.');
      }
    } catch (error) {
      setError(error.response?.data?.error || error.response?.data?.message || 'Could not generate a code. Check the subject and try again.');
    } finally {setBusy(false);}
  };
  const loadCurrentAttendance = async () => {
    setShowCurrent(true); setCurrentBusy(true); setCurrentError('');
    try {
      const res = await axios.post(`${BASE_URL}/teacher/getcodeattendance`, { code, sec: selectedSection, subject: subject.trim(), year: selectedYear }, { withCredentials: true });
      setAttendees(res.data?.students || []);
    } catch (err) { setCurrentError(err.response?.data?.message || 'Could not load this session’s attendance.'); }
    finally { setCurrentBusy(false); }
  };
  const markAbsent = async (student) => {
    setRemovingId(student.attendance_id); setCurrentError('');
    try {
      await axios.post(`${BASE_URL}/teacher/markstudentabsent`, { code, sec: selectedSection, subject: subject.trim(), year: selectedYear, attendanceId: student.attendance_id }, { withCredentials: true });
      setAttendees((items) => items.filter((item) => item.attendance_id !== student.attendance_id));
    } catch (err) { setCurrentError(err.response?.data?.message || 'Could not mark this student absent.'); }
    finally { setRemovingId(null); }
  };
  return (
    <div className="app-page">
      <header className="topbar"><button className="brand" onClick={()=>navigate('/teachhome')}><span className="brand-icon"><ClipboardCheck size={21}/></span>AttTrack</button><button className="btn btn-quiet" onClick={()=>navigate('/teachhome')}><ArrowLeft size={16}/> Dashboard</button></header>
      <main className="main-wrap" style={{maxWidth:800}}><div className="eyebrow">Teacher workspace / New session</div><h1 className="page-title">Generate attendance code</h1><p className="muted" style={{margin:'0 0 24px'}}>Set up a class session. Students can use the code to check in for the next 10 minutes.</p>
      <div className="card card-pad">
      {/* <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            hii
          </h2>
        </div>

        <form className="mt-8 space-y-6" >
        <div>
              <label htmlFor="numofstd" className="sr-only">
                Number of students
              </label>
              <div className="relative">
                <input
                  id="numofstd"
                  name="numofstd"
                  type="numofstd"
                  autoComplete="numofstd"
                  required
                  onChange={(e) => setnumstud(e.target.value)}
                  className="appearance-none relative block w-full pl-10 pr-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Number of students"
                />
              </div>
            </div>

          <div className="space-y-4">
              <div>
                <label htmlFor="year" className="sr-only">
                  Year
                </label>
                <div className="relative">
                  <input
                    id="Year"
                    name="Year"
                    type="text"
                    onChange={(e) => setyear(e.target.value)}
                    className="appearance-none relative block w-full pl-10 pr-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                    placeholder="Year"
                  />
                </div>
              </div>
            

            <div>
              <label htmlFor="section" className="sr-only">
                Section
              </label>
              <div className="relative">
                <input
                  id="section"
                  name="section"
                  type="section"
                  autoComplete="section"
                  required
                  onChange={(e) => setsec(e.target.value)}
                  className="appearance-none relative block w-full pl-10 pr-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="section"
                />
              </div>
            </div>

            <div>
              <label htmlFor="subject" className="sr-only">
                Subject
              </label>
              <div className="relative">
                <input
                  id="subject"
                  name="subject"
                  type="subject"
                  required
                  onChange={(e) => setsub(e.target.value)}
                  className="appearance-none relative block w-full pl-10 pr-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="subject"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            Submit
          </button>
        </form>
      </div> */}
      <form onSubmit={handleGenCode} style={{display:'grid',gap:17}}>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Academic Year
              </label>
              <select
                required
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="control"
              >
                <option value={""}>
                  Select Year
                </option>
                {[1, 2, 3, 4].map((year) => (
                  <option value={year} key={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Section</label>
              <select
                required
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="control"
              >
                <option value={""}>
                  Select Section
                </option>

                {["CSA", "CSB", "ITA", "ITB"].map((section) => (
                  <option key={section} value={section}>
                    {section}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="control"
                placeholder="Enter Subject..."
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                No. of Students
              </label>
              {/* <select 
                  value={studentNum}
                  onChange={(e) => setStudentNum(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i} value={`Class ${i + 1}`}>Class {i + 1}</option>
                  ))}
                </select> */}
              <input
                type="number" min="1" max="500" required
                value={studentNum}
                onChange={(e) => setStudentNum(e.target.value)}
                className="control"
                placeholder="Enter No. of Students"

              />
            </div>

            <div className="flex items-end">
              <button
                type="submit" disabled={busy}
                className="btn"
              >
                <QrCode size={17}/>{busy?'Generating…':'Generate code'}
              </button>
            </div>
      </form>
      {error&&<p role="alert" style={{color:'#bc5042',margin:'14px 0 0'}}>{error}</p>}
      {code&&<div style={{marginTop:22,padding:20,borderRadius:14,background:'#f2f5ff',border:'1px solid #dfe6ff'}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}><div><div className="eyebrow">Share with your class · expires in 10 minutes</div><div style={{font:'800 32px Manrope',letterSpacing:'.18em',color:'#344fbb',marginTop:7}}>{code}</div></div><div style={{display:'flex',gap:9,flexWrap:'wrap'}}><button className="btn btn-secondary" onClick={async()=>{await navigator.clipboard.writeText(String(code));setCopied(true);setTimeout(()=>setCopied(false),1800);}}><Copy size={16}/>{copied?'Copied':'Copy code'}</button><button className="btn" onClick={loadCurrentAttendance}><Users size={16}/>Check current attendance</button></div></div></div>}
      <button className="btn btn-quiet" style={{marginTop:20}} onClick={()=>navigate('/getattend')}>Review attendance records</button>
      </div></main>
      {showCurrent&&<div role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget)setShowCurrent(false);}} style={{position:'fixed',inset:0,zIndex:30,background:'#18243b77',display:'grid',placeItems:'center',padding:18}}><section role="dialog" aria-modal="true" aria-labelledby="attendance-modal-title" className="card" style={{width:'min(620px,100%)',maxHeight:'min(680px,90vh)',overflow:'auto',padding:24,boxShadow:'0 25px 80px #10204444'}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:14,marginBottom:18}}><div><div className="eyebrow">{selectedSection} · Year {selectedYear} · {subject}</div><h2 id="attendance-modal-title" style={{fontSize:22,margin:'6px 0'}}>Current session</h2><p className="muted" style={{fontSize:13,margin:0}}>Students who have checked in with this class code.</p></div><button className="btn btn-quiet" aria-label="Close" onClick={()=>setShowCurrent(false)} style={{padding:9}}><X size={18}/></button></div><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}><strong>{attendees.length} present</strong><button className="btn btn-quiet" disabled={currentBusy} onClick={loadCurrentAttendance}>{currentBusy?'Refreshing…':'Refresh list'}</button></div>{currentError&&<p role="alert" style={{color:'#bc5042',fontSize:13}}>{currentError}</p>}{currentBusy?<div className="empty-state">Loading attendance…</div>:attendees.length===0?<div className="empty-state"><div className="empty-icon"><Users size={20}/></div>No students have checked in yet.</div>:<div className="table-wrap"><table><thead><tr><th>Student</th><th>Roll number</th><th aria-label="Actions"/></tr></thead><tbody>{attendees.map(student=><tr key={student.attendance_id}><td style={{fontWeight:700,color:'#26334d'}}>{student.student_name}</td><td>{student.roll_no || '—'}</td><td style={{textAlign:'right'}}><button className="btn btn-quiet" disabled={removingId===student.attendance_id} onClick={()=>markAbsent(student)} title="Mark absent" aria-label={`Mark ${student.student_name} absent`} style={{color:'#bc5042',padding:'8px 10px'}}><UserRoundX size={16}/>{removingId===student.attendance_id?'Updating…':'Mark absent'}</button></td></tr>)}</tbody></table></div>}<div style={{display:'flex',justifyContent:'flex-end',marginTop:18}}><button className="btn btn-quiet" onClick={()=>setShowCurrent(false)}>Done</button></div></section></div>}
    </div>
  );
}

export default GenCode;
