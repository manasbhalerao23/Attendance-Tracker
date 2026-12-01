import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ClipboardCheck,
  FileText,
  Search,
  Users,
} from "lucide-react";
import { BASE_URL } from "../../Utilities/constant";

export default function GetAttend() {
  const [year, setYear] = useState("");
  const [section, setSection] = useState("");
  const [subject, setSubject] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [students, setStudents] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const navigate = useNavigate();
  const downloadSheet = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await axios.post(
        `${BASE_URL}/teacher/getattendancesheet`,
        { from, to, sec: section, subject: subject.trim(), year },
        { withCredentials: true, responseType: "blob" },
      );
      const url = URL.createObjectURL(
        new Blob([res.data], { type: "text/csv;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `attendance-${section}-${year}-${from}-to-${to}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      let detail =
        "Could not download the attendance sheet. Check the selected details and try again.";
      if (err.response?.data instanceof Blob) {
        try {
          detail = JSON.parse(await err.response.data.text()).message || detail;
        } catch {
          /* use fallback */
        }
      }
      setError(detail);
    } finally {
      setBusy(false);
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSearched(false);
    try {
      const res = await axios.post(
        `${BASE_URL}/teacher/getAttendance`,
        { year, sec: section, subject: subject.trim() },
        { withCredentials: true },
      );
      setStudents(Array.isArray(res.data) ? res.data : []);
      setSearched(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load this class. Check the subject and section, then try again.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="app-page">
      <header className="topbar">
        <button className="brand" onClick={() => navigate("/teachhome")}>
          <span className="brand-icon">
            <ClipboardCheck size={21} />
          </span>
          AttTrack
        </button>
        <button
          className="btn btn-quiet"
          onClick={() => navigate("/teachhome")}
        >
          <ArrowLeft size={16} /> Dashboard
        </button>
      </header>
      <main className="main-wrap">
        <div className="eyebrow">Teacher workspace / Class records</div>
        <h1 className="page-title">Attendance records</h1>
        <p className="muted" style={{ margin: "0 0 24px" }}>
          Choose a class and subject to review attendance or download a
          date-wise CSV.
        </p>
        <section className="card card-pad" style={{ marginBottom: 20 }}>
          <form
            onSubmit={submit}
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
              alignItems: "end",
            }}
          >
            <div className="field">
              <label htmlFor="year">Academic year</label>
              <select
                className="control"
                id="year"
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
              >
                <option value="">Select year</option>
                {[1, 2, 3, 4].map((v) => (
                  <option key={v} value={v}>
                    {v}
                    {v === 1
                      ? "st"
                      : v === 2
                        ? "nd"
                        : v === 3
                          ? "rd"
                          : "th"}{" "}
                    year
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="from-date">From date</label>
              <input
                className="control"
                id="from-date"
                type="date"
                required
                max={to || undefined}
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="to-date">To date</label>
              <input
                className="control"
                id="to-date"
                type="date"
                required
                min={from || undefined}
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="section">Section</label>
              <select
                className="control"
                id="section"
                required
                value={section}
                onChange={(e) => setSection(e.target.value)}
              >
                <option value="">Select section</option>
                {[
                  "CSA",
                  "CSB",
                  "ITA",
                  "ITB",
                  "ETCA",
                  "ETCB",
                  "EI",
                  "MECH",
                  "CIVIL",
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="subject">Subject</label>
              <input
                className="control"
                id="subject"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject name"
              />
            </div>
            <button className="btn" type="submit" disabled={busy}>
              <Search size={16} />
              {busy ? "Searching…" : "Show records"}
            </button>
          </form>
          {error && (
            <p role="alert" style={{ color: "#bc5042", margin: "14px 0 0" }}>
              {error}
            </p>
          )}
        </section>
        <form
          onSubmit={downloadSheet}
          className="card card-pad"
          style={{
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <strong style={{ color: "#26334d" }}>
              Date-wise attendance sheet
            </strong>
            <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
              CSV includes every date in your selected range, with P/A for each
              student.
            </div>
          </div>
          <button
            className="btn"
            type="submit"
            disabled={
              busy || !from || !to || !year || !section || !subject.trim()
            }
          >
            <FileText size={16} />
            {busy ? "Preparing CSV…" : "Download CSV"}
          </button>
        </form>
        <section className="card">
          <div
            className="card-pad"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <h2 style={{ fontSize: 19, margin: "0 0 4px" }}>
                Class overview
              </h2>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                {searched
                  ? `${students.length} students · Year ${year} · ${section} · ${subject}`
                  : "Your results will appear here after you search."}
              </p>
            </div>
            {searched && (
              <span
                className="pill"
                style={{ background: "#edf1ff", color: "#4e6fe5" }}
              >
                <Users size={14} />
                {students.length} students
              </span>
            )}
          </div>
          {searched && students.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <FileText size={20} />
              </div>
              No students found for these details. Check the subject and class.
            </div>
          ) : !searched ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Search size={20} />
              </div>
              Choose a year, section, and subject to view attendance.
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student</th>
                    <th>Roll number</th>
                    <th>Attended</th>
                    <th>Attendance rate</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => {
                    const pct = Number(s.attendance_percentage) || 0;
                    return (
                      <tr key={s.student_id || i}>
                        <td>{i + 1}</td>
                        <td style={{ fontWeight: 700, color: "#26334d" }}>
                          {s.student_name}
                        </td>
                        <td>{s.roll_no || "—"}</td>
                        <td>{s.attended_classes} classes</td>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                              minWidth: 145,
                            }}
                          >
                            <div className="progress" style={{ flex: 1 }}>
                              <span
                                style={{
                                  width: `${Math.min(pct, 100)}%`,
                                  background:
                                    pct >= 75
                                      ? "#36ad6c"
                                      : pct >= 60
                                        ? "#e1a72c"
                                        : "#df6656",
                                }}
                              />
                            </div>
                            <strong
                              style={{
                                fontSize: 12,
                                color:
                                  pct >= 75
                                    ? "#23864e"
                                    : pct >= 60
                                      ? "#a77718"
                                      : "#c04f3d",
                              }}
                            >
                              {pct.toFixed(0)}%
                            </strong>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
