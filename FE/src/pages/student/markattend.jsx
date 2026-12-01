import { useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  KeyRound,
  MapPin,
} from "lucide-react";
import { BASE_URL } from "../../Utilities/constant";

export default function MarkAttend() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.cart);
  const [code, setCode] = useState("");
  const [subject, setSubject] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const getLocation = () =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Location is not supported by this browser."));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) =>
          resolve({ latitude: coords.latitude, longitude: coords.longitude }),
        () =>
          reject(
            new Error(
              "Location permission is needed to check in. Please allow location access and try again.",
            ),
          ),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
      );
    });
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSuccess(false);
    try {
      const loc = await getLocation();
      const res = await axios.post(
        `${BASE_URL}/student/markAttendance`,
        {
          code: code.trim(),
          subject: subject.trim(),
          ...loc,
          student_id: user?.student_Id,
          role: user?.role,
          section: user?.section,
          year: user?.year,
        },
        { withCredentials: true },
      );
      if (res.data?.message === "Wrong Code")
        throw new Error(
          "That code was not recognized. Check it with your teacher and try again.",
        );
      setSuccess(true);
      setMessage("Attendance marked. You’re all set!");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          err.message ||
          "Could not mark attendance. Please check your details and try again.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="app-page">
      <header className="topbar">
        <button className="brand" onClick={() => navigate("/studhome")}>
          <span className="brand-icon">
            <ClipboardCheck size={21} />
          </span>
          AttTrack
        </button>
        <button className="btn btn-quiet" onClick={() => navigate("/studhome")}>
          <ArrowLeft size={16} /> Dashboard
        </button>
      </header>
      <main className="main-wrap" style={{ maxWidth: 760 }}>
        <div className="eyebrow">Student workspace / Check in</div>
        <h1 className="page-title">Mark attendance</h1>
        <p className="muted" style={{ margin: "0 0 24px" }}>
          Enter the code shared by your teacher to record today’s class.
        </p>
        <section className="card card-pad">
          <div
            style={{
              display: "flex",
              gap: 14,
              alignItems: "center",
              marginBottom: 22,
            }}
          >
            <div className="stat-icon">
              <KeyRound size={21} />
            </div>
            <div>
              <h2 style={{ fontSize: 18, margin: "0 0 4px" }}>
                Class check-in
              </h2>
              <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                Your location helps confirm you’re attending on campus.
              </p>
            </div>
          </div>
          <form onSubmit={submit} style={{ display: "grid", gap: 18 }}>
            <div className="field">
              <label htmlFor="class-code">Attendance code</label>
              <input
                id="class-code"
                className="control"
                autoComplete="one-time-code"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter the code from your teacher"
              />
            </div>
            <div className="field">
              <label htmlFor="class-subject">Subject</label>
              <input
                id="class-subject"
                className="control"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Database Management Systems"
              />
            </div>
            <div
              style={{
                display: "flex",
                gap: 9,
                alignItems: "center",
                padding: "12px 14px",
                background: "#f5f7fc",
                borderRadius: 10,
                color: "#75819a",
                fontSize: 13,
              }}
            >
              <MapPin size={17} color="#637bec" />
              Location is requested only when you submit.
            </div>
            {message && (
              <div
                role="status"
                className="pill"
                style={{
                  borderRadius: 10,
                  padding: 12,
                  background: success ? "#e9f8ef" : "#fff0ed",
                  color: success ? "#23864e" : "#c04f3d",
                }}
              >
                {success && <CheckCircle2 size={17} />} {message}
              </div>
            )}
            <button className="btn" type="submit" disabled={busy}>
              {busy ? "Checking you in…" : "Submit attendance"}{" "}
              {!busy && (
                <ArrowLeft size={16} style={{ transform: "rotate(180deg)" }} />
              )}
            </button>
            {success && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate("/studhome")}
              >
                Back to dashboard
              </button>
            )}
          </form>
        </section>
      </main>
    </div>
  );
}
