import { useCallback, useEffect, useState } from 'react';

const API = '/api';

function App() {
  const [page, setPage] = useState('Dashboard');
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointments: 0
  });
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: '', text: '' });

  const [patientForm, setPatientForm] = useState({
    name: '', age: '', gender: 'Male'
  });
  const [appointmentForm, setAppointmentForm] = useState({
    patientId: '', doctorId: '',
    appointmentDate: new Date().toLocaleDateString('en-CA')
  });

  const request = async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || `Request failed (${response.status})`);
    }

    if (response.status === 204) return null;
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [dashboard, patientData, doctorData, appointmentData] =
        await Promise.all([
          request('/dashboard/stats'),
          request('/patients'),
          request('/doctors'),
          request('/appointments')
        ]);

      setStats(dashboard);
      setPatients(patientData);
      setDoctors(doctorData);
      setAppointments(appointmentData);
    } catch (error) {
      setNotice({ type: 'error', text: `Unable to load data: ${error.message}` });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const notify = (type, text) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice({ type: '', text: '' }), 4500);
  };

  const addPatient = async (event) => {
    event.preventDefault();
    try {
      await request('/patients', {
        method: 'POST',
        body: JSON.stringify({
          name: patientForm.name.trim(),
          age: Number(patientForm.age),
          gender: patientForm.gender
        })
      });
      setPatientForm({ name: '', age: '', gender: 'Male' });
      notify('success', 'Patient registered successfully.');
      await loadData();
    } catch (error) {
      notify('error', `Could not register patient: ${error.message}`);
    }
  };

  const deletePatient = async (id) => {
    if (!window.confirm('Delete this patient?')) return;
    try {
      await request(`/patients/${id}`, { method: 'DELETE' });
      notify('success', 'Patient deleted.');
      await loadData();
    } catch (error) {
      notify('error', `Could not delete patient: ${error.message}`);
    }
  };

  const bookAppointment = async (event) => {
    event.preventDefault();
    try {
      await request('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patientId: Number(appointmentForm.patientId),
          doctorId: Number(appointmentForm.doctorId),
          appointmentDate: appointmentForm.appointmentDate
        })
      });
      notify('success', 'Appointment booked successfully.');
      setAppointmentForm({
        patientId: '', doctorId: '',
        appointmentDate: new Date().toLocaleDateString('en-CA')
      });
      await loadData();
    } catch (error) {
      notify('error', `Could not book appointment: ${error.message}`);
    }
  };

  const navItems = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'Patients', icon: '♙' },
    { name: 'Doctors', icon: '✚' },
    { name: 'Appointments', icon: '▣' }
  ];

  const patientName = (id) =>
    patients.find((patient) => patient.id === id)?.name || `Patient #${id}`;

  const doctorName = (id) =>
    doctors.find((doctor) => doctor.id === id)?.name || `Doctor #${id}`;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">✚</div>
          <div>
            <strong>CarePoint</strong>
            <span>HOSPITAL MANAGEMENT</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav>
          {navItems.map((item) => (
            <button
              key={item.name}
              className={`nav-link ${page === item.name ? 'active' : ''}`}
              onClick={() => setPage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
              {page === item.name && <span className="active-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="support-icon">♡</div>
          <div>
            <strong>Care that connects</strong>
            <span>Hospital operations portal</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="eyebrow">HOSPITAL MANAGEMENT SYSTEM</div>
            <h1>{page}</h1>
          </div>
          <div className="topbar-right">
            <span className="system-status"><i /> System connected</span>
            <div className="avatar">CP</div>
          </div>
        </header>

        {notice.text && (
          <div className={`notice ${notice.type}`} role="status">
            {notice.text}
            <button onClick={() => setNotice({ type: '', text: '' })}>×</button>
          </div>
        )}

        {loading ? (
          <div className="loading">Loading hospital information…</div>
        ) : (
          <>
            {page === 'Dashboard' && (
              <>
                <section className="welcome-panel">
                  <div>
                    <span className="welcome-tag">OVERVIEW</span>
                    <h2>Good day. Here's your hospital at a glance.</h2>
                    <p>Manage patients, doctors and appointments from one place.</p>
                  </div>
                  <div className="welcome-symbol">✚</div>
                </section>

                <section className="stats-grid">
                  <StatCard title="Total patients" value={stats.totalPatients}
                    icon="♙" color="blue" note="Registered patients" />
                  <StatCard title="Medical staff" value={stats.totalDoctors}
                    icon="✚" color="purple" note="Available doctors" />
                  <StatCard title="Appointments" value={stats.totalAppointments}
                    icon="▣" color="green" note="Scheduled appointments" />
                </section>

                <section className="content-grid">
                  <div className="panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Recent appointments</h3>
                        <p>Your latest scheduled visits</p>
                      </div>
                      <button className="text-button" onClick={() => setPage('Appointments')}>
                        View all →
                      </button>
                    </div>
                    <AppointmentTable
                      appointments={appointments.slice(0, 5)}
                      patientName={patientName}
                      doctorName={doctorName}
                    />
                  </div>

                  <div className="panel quick-panel">
                    <h3>Quick actions</h3>
                    <p>Common hospital operations</p>
                    <button className="quick-action" onClick={() => setPage('Patients')}>
                      <span className="quick-icon blue-bg">♙</span>
                      <span><strong>Register patient</strong><small>Add a new patient record</small></span>
                      <b>→</b>
                    </button>
                    <button className="quick-action" onClick={() => setPage('Appointments')}>
                      <span className="quick-icon green-bg">▣</span>
                      <span><strong>Book appointment</strong><small>Schedule a doctor visit</small></span>
                      <b>→</b>
                    </button>
                    <button className="quick-action" onClick={() => setPage('Doctors')}>
                      <span className="quick-icon purple-bg">✚</span>
                      <span><strong>View medical staff</strong><small>Browse doctor directory</small></span>
                      <b>→</b>
                    </button>
                  </div>
                </section>
              </>
            )}

            {page === 'Patients' && (
              <section className="page-grid">
                <div className="panel form-panel">
                  <h3>Register a patient</h3>
                  <p>Add a patient to the hospital records.</p>
                  <form onSubmit={addPatient}>
                    <label>Full name</label>
                    <input required maxLength="100" placeholder="Enter patient name"
                      value={patientForm.name}
                      onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })} />
                    <label>Age</label>
                    <input required type="number" min="0" max="120" placeholder="Enter age"
                      value={patientForm.age}
                      onChange={(e) => setPatientForm({ ...patientForm, age: e.target.value })} />
                    <label>Gender</label>
                    <select value={patientForm.gender}
                      onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                    <button className="primary-button" type="submit">＋ Register patient</button>
                  </form>
                </div>
                <div className="panel table-panel">
                  <div className="panel-heading">
                    <div><h3>Patient directory</h3><p>{patients.length} registered patients</p></div>
                    <button className="text-button" onClick={loadData}>↻ Refresh</button>
                  </div>
                  <PatientTable patients={patients} onDelete={deletePatient} />
                </div>
              </section>
            )}

            {page === 'Doctors' && (
              <section className="panel">
                <div className="panel-heading">
                  <div><h3>Medical staff directory</h3><p>{doctors.length} doctors registered</p></div>
                  <button className="text-button" onClick={loadData}>↻ Refresh</button>
                </div>
                <div className="doctor-grid">
                  {doctors.map((doctor) => (
                    <div className="doctor-card" key={doctor.id}>
                      <div className="doctor-avatar">✚</div>
                      <div>
                        <h3>{doctor.name}</h3>
                        <p>{doctor.specialization}</p>
                        <span className="doctor-id">DOCTOR ID · {doctor.id}</span>
                      </div>
                      <span className="available-pill"><i /> Registered</span>
                    </div>
                  ))}
                  {doctors.length === 0 && <EmptyState text="No doctors found." />}
                </div>
              </section>
            )}

            {page === 'Appointments' && (
              <section className="page-grid">
                <div className="panel form-panel">
                  <h3>Book an appointment</h3>
                  <p>Schedule a patient visit with a doctor.</p>
                  <form onSubmit={bookAppointment}>
                    <label>Select patient</label>
                    <select required value={appointmentForm.patientId}
                      onChange={(e) => setAppointmentForm({ ...appointmentForm, patientId: e.target.value })}>
                      <option value="">Choose a patient</option>
                      {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <label>Select doctor</label>
                    <select required value={appointmentForm.doctorId}
                      onChange={(e) => setAppointmentForm({ ...appointmentForm, doctorId: e.target.value })}>
                      <option value="">Choose a doctor</option>
                      {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} — {d.specialization}</option>)}
                    </select>
                    <label>Appointment date</label>
                    <input required type="date" min={new Date().toLocaleDateString('en-CA')}
                      value={appointmentForm.appointmentDate}
                      onChange={(e) => setAppointmentForm({ ...appointmentForm, appointmentDate: e.target.value })} />
                    <button className="primary-button" type="submit"
                      disabled={!patients.length || !doctors.length}>＋ Book appointment</button>
                    {(!patients.length || !doctors.length) &&
                      <small className="form-hint">Register a patient and ensure a doctor is available before booking.</small>}
                  </form>
                </div>
                <div className="panel table-panel">
                  <div className="panel-heading">
                    <div><h3>Appointment schedule</h3><p>{appointments.length} appointments</p></div>
                    <button className="text-button" onClick={loadData}>↻ Refresh</button>
                  </div>
                  <AppointmentTable appointments={appointments}
                    patientName={patientName} doctorName={doctorName} />
                </div>
              </section>
            )}
          </>
        )}

        <footer>CarePoint HMS <span>•</span> Internal management portal</footer>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon, color, note }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-title">{title}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function PatientTable({ patients, onDelete }) {
  if (!patients.length) return <EmptyState text="No patients registered yet." />;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Patient</th><th>Age</th><th>Gender</th><th>Action</th></tr></thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p.id}>
              <td><strong>{p.name}</strong><small className="sub-cell">ID #{p.id}</small></td>
              <td>{p.age}</td><td>{p.gender}</td>
              <td><button className="delete-button" onClick={() => onDelete(p.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AppointmentTable({ appointments, patientName, doctorName }) {
  if (!appointments.length) return <EmptyState text="No appointments scheduled yet." />;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Patient</th><th>Doctor</th><th>Date</th></tr></thead>
        <tbody>
          {appointments.map((a) => (
            <tr key={a.id}>
              <td><strong>{patientName(a.patientId)}</strong></td>
              <td>{doctorName(a.doctorId)}</td>
              <td><span className="date-pill">{a.appointmentDate}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyState({ text }) {
  return <div className="empty-state"><span>▤</span><p>{text}</p></div>;
}

export default App;
