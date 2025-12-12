import { Routes, Route } from 'react-router';
import { HomePage } from './pages/Home';
import { SessionPage } from './pages/Session';
import { AuthCallbackPage } from './pages/AuthCallback';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/session/:sessionId" element={<SessionPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
    </Routes>
  );
}

export default App;
