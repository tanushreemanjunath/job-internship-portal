import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export default function App() {
  const [jobs, setJobs] = useState([]);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [mode, setMode] = useState('login');
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', company: '' });
  const [jobForm, setJobForm] = useState({ title: '', company: '', location: 'Remote', type: 'Internship', description: '' });
  const [applications, setApplications] = useState([]);

  async function request(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (!(options.body instanceof FormData) && options.body) headers['Content-Type'] = 'application/json';
    const response = await fetch(`${API}${path}`, { ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Request failed');
    return data;
  }
  async function loadJobs() {
    try { setJobs(await request(`/jobs?q=${encodeURIComponent(query)}`)); }
    catch (e) { setMessage(e.message); }
  }
  useEffect(() => { loadJobs(); }, [query]);
  async function authenticate(e) {
    e.preventDefault(); setMessage('');
    try {
      const data = await request(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(form) });
      if (mode === 'register') { setMessage('Account created. Please log in.'); setMode('login'); }
      else {
        setToken(data.token); setUser(data.user);
        localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user));
        setMessage(`Welcome, ${data.user.name}`);
      }
    } catch (e) { setMessage(e.message); }
  }
  function logout() {
    setToken(''); setUser(null); localStorage.removeItem('token'); localStorage.removeItem('user');
    setApplications([]); setMessage('You have logged out.');
  }
  async function createJob(e) {
    e.preventDefault();
    try { await request('/jobs', { method: 'POST', body: JSON.stringify(jobForm) }); setMessage('Opportunity published.'); setJobForm({ title:'', company:'', location:'Remote', type:'Internship', description:'' }); loadJobs(); }
    catch (e) { setMessage(e.message); }
  }
  async function apply(jobId, file) {
    if (!file) return setMessage('Choose a PDF resume first.');
    const body = new FormData(); body.append('resume', file);
    try { await request(`/applications/${jobId}`, { method: 'POST', body }); setMessage('Application submitted successfully.'); }
    catch (e) { setMessage(e.message); }
  }
  async function loadApplications() {
    try { setApplications(await request('/applications/mine')); }
    catch (e) { setMessage(e.message); }
  }
  async function loadApplicants(jobId) {
    try {
      const rows = await request(`/applications/job/${jobId}`);
      setApplications(rows);
    } catch (e) { setMessage(e.message); }
  }
  async function updateStatus(id, status) {
    try { await request(`/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); setMessage('Application status updated.'); }
    catch (e) { setMessage(e.message); }
  }

  return <main className="shell">
    <header><div><span className="logo">CC</span><span className="brand">CareerConnect</span></div>
      <nav><a href="#opportunities">Opportunities</a>{user?.role === 'student' && <button className="ghost" onClick={loadApplications}>My applications</button>}{user && <span className="user">{user.name} · {user.role}</span>}{user ? <button onClick={logout}>Logout</button> : <a href="#account">Login / Register</a>}</nav>
    </header>
    <section className="hero"><p className="eyebrow">YOUR NEXT OPPORTUNITY STARTS HERE</p><h1>Find work that moves<br/><em>your future forward.</em></h1><p>Discover jobs and internships, connect with recruiters and take the next step in your career.</p><a className="primary linkbtn" href="#opportunities">Explore opportunities ↓</a></section>
    {message && <div className="notice">{message}</div>}
    {!user && <section id="account" className="panel auth"><div><p className="eyebrow">GET STARTED</p><h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p className="muted">Students and recruiters can join CareerConnect.</p></div>
      <form onSubmit={authenticate}><div className="switch"><button type="button" className={mode==='login'?'selected':''} onClick={()=>setMode('login')}>Login</button><button type="button" className={mode==='register'?'selected':''} onClick={()=>setMode('register')}>Register</button></div>
        {mode==='register' && <input placeholder="Full name" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>}
        <input type="email" placeholder="Email address" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
        <input type="password" placeholder="Password (minimum 8 characters)" minLength="8" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
        {mode==='register' && <><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="student">Student</option><option value="recruiter">Recruiter</option></select>{form.role==='recruiter' && <input placeholder="Company name" value={form.company} onChange={e=>setForm({...form,company:e.target.value})}/>}</>}
        <button className="primary" type="submit">{mode==='login'?'Login':'Create account'}</button>
      </form>
    </section>}
    {user?.role === 'recruiter' && <section className="panel"><p className="eyebrow">RECRUITER WORKSPACE</p><h2>Publish an opportunity</h2><form className="jobform" onSubmit={createJob}><input placeholder="Job / internship title" required value={jobForm.title} onChange={e=>setJobForm({...jobForm,title:e.target.value})}/><input placeholder="Company" required value={jobForm.company} onChange={e=>setJobForm({...jobForm,company:e.target.value})}/><input placeholder="Location" value={jobForm.location} onChange={e=>setJobForm({...jobForm,location:e.target.value})}/><select value={jobForm.type} onChange={e=>setJobForm({...jobForm,type:e.target.value})}><option>Internship</option><option>Job</option></select><textarea placeholder="Describe the opportunity" required value={jobForm.description} onChange={e=>setJobForm({...jobForm,description:e.target.value})}/><button className="primary">Publish listing</button></form></section>}
    {user?.role === 'admin' && <section className="panel"><p className="eyebrow">ADMINISTRATOR</p><h2>Admin dashboard</h2><p className="muted">The admin statistics API is available at <code>/api/admin/stats</code>. Use an authenticated admin session to retrieve platform counts.</p></section>}
    <section id="opportunities" className="listings"><div className="sectionhead"><div><p className="eyebrow">EXPLORE & APPLY</p><h2>Latest opportunities</h2></div><input className="search" placeholder="Search title, company or skill..." value={query} onChange={e=>setQuery(e.target.value)}/></div>
      <div className="cards">{jobs.map(job=><article className="job" key={job._id}><div className="jobtop"><span className="tag">{job.type}</span><span className="muted">{job.location}</span></div><h3>{job.title}</h3><p className="company">{job.company}</p><p>{job.description}</p><small className="muted">{(job.skills||[]).join(' · ')}</small>
        {user?.role==='student' && <label className="apply">Apply with PDF resume<input type="file" accept="application/pdf,.pdf" onChange={e=>apply(job._id,e.target.files[0])}/></label>}
        {user?.role==='recruiter' && <button className="ghost" onClick={()=>loadApplicants(job._id)}>View applicants</button>}
      </article>)}</div>
      {jobs.length===0 && <p className="muted">No opportunities found yet. Recruiters can publish the first listing.</p>}
    </section>
    {applications.length>0 && <section className="panel"><h2>{user?.role==='student'?'My applications':'Applicants'}</h2>{applications.map(a=><div className="application" key={a._id}><b>{a.job?.title || a.student?.name}</b><span>{a.status}</span>{a.student?.email && <small>{a.student.email}</small>}{user?.role==='recruiter' && <select defaultValue={a.status} onChange={e=>updateStatus(a._id,e.target.value)}><option>Under Review</option><option>Shortlisted</option><option>Rejected</option><option>Selected</option></select>}</div>)}</section>}
    <footer>CareerConnect · Job and Internship Portal · DevOps academic project</footer>
  </main>;
}
