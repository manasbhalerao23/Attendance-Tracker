import axios from "axios";
import { useState } from "react";
import { BASE_URL } from "../../Utilities/constant";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ClipboardCheck, Copy, QrCode } from "lucide-react";
function GenCode() {
  const [studentNum, setStudentNum] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [subject, setSubject] = useState('');
  const [code,setCode]=useState('');
  const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [copied,setCopied]=useState(false);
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
      {code&&<div style={{marginTop:22,padding:20,borderRadius:14,background:'#f2f5ff',border:'1px solid #dfe6ff'}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}}><div><div className="eyebrow">Share with your class · expires in 10 minutes</div><div style={{font:'800 32px Manrope',letterSpacing:'.18em',color:'#344fbb',marginTop:7}}>{code}</div></div><button className="btn btn-secondary" onClick={async()=>{await navigator.clipboard.writeText(String(code));setCopied(true);setTimeout(()=>setCopied(false),1800);}}><Copy size={16}/>{copied?'Copied':'Copy code'}</button></div></div>}
      <button className="btn btn-quiet" style={{marginTop:20}} onClick={()=>navigate('/getattend')}>Review attendance records</button>
      </div></main>
    </div>
  );
}

export default GenCode;
