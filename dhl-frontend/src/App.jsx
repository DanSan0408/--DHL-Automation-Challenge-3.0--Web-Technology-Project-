import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Upload from './pages/Upload/Upload'; // NEW
import ProtectedRoute from './components/ProtectedRoute';
import IncidentDetail from './components/IncidentDetail'; 


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        
        <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
        } />

        <Route path="/upload" element={
            <ProtectedRoute>
              <Upload />
            </ProtectedRoute>
        } />

        <Route path="/incident/:id" element={<IncidentDetail />} />

      </Routes>
    </Router>
  );
}

export default App;