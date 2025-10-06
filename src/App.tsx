import { BrowserRouter } from 'react-router-dom';
import AppRouter from './routes/AppRouter';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Styles/global.css';
import { AuthProvider } from './contexts/AuthContext';
import { JobProvider } from './contexts/JobContext';
import { HRProvider } from './contexts/HRContext';
import { CandidateProvider } from './contexts/CandidateContext';
import React from 'react';
import { ToastContainer } from 'react-toastify';

const AppContent: React.FC = () => {
  return (
    <>
      <AppRouter />
    </>
  );
};

function App() {
  return (
   
<AuthProvider>
      <BrowserRouter>
        <JobProvider>
          <HRProvider>
            <CandidateProvider>
              <AppContent />
              <ToastContainer position="top-right" autoClose={3000} />
            </CandidateProvider>
          </HRProvider>
        </JobProvider>
      </BrowserRouter>
    </AuthProvider>

  );
}

export default App;