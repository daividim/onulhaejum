import React, { useState } from 'react';
import { T, MOCK_JOBS } from './lib/theme';
import { BottomNav } from './components/UI';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import Settlement from './pages/Settlement';
import Profile from './pages/Profile';

export default function App() {
  const [page, setPage] = useState("jobs");
  const [jobs, setJobs] = useState(MOCK_JOBS);
  const [selectedJob, setSelectedJob] = useState(null);

  const handleStatusChange = (id, newStatus) => {
    setJobs(prev => prev.map(j => j.id===id ? {...j, status:newStatus} : j));
    setSelectedJob(prev => prev ? {...prev, status:newStatus} : null);
  };

  const renderPage = () => {
    if (selectedJob) {
      return <JobDetail job={selectedJob} onBack={()=>setSelectedJob(null)} onStatusChange={handleStatusChange} />;
    }
    switch(page) {
      case "jobs":       return <Jobs jobs={jobs} onSelect={setSelectedJob} />;
      case "settlement": return <Settlement />;
      case "profile":    return <Profile />;
      default:           return <Jobs jobs={jobs} onSelect={setSelectedJob} />;
    }
  };

  return (
    <div style={{ minHeight:"100vh", background:T.bg.primary, paddingBottom:60, maxWidth:480, margin:"0 auto" }}>
      {renderPage()}
      {!selectedJob && <BottomNav active={page} onChange={(p)=>{setPage(p);setSelectedJob(null);}} />}
    </div>
  );
}
