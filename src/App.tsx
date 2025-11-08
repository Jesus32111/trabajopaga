import { useState } from 'react';
import AuthPage from './components/AuthPage';
import HomePage from './components/HomePage';
import ChatWidget from './components/ChatWidget'; // Importar el ChatWidget
import './index.css';

// This is a simplified user type. In a real app, you might not want to pass the whole user object around.
type User = {
  nombre: string;
  email: string;
};

function App() {
  const [user, setUser] = useState<User | null>(null);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    setUser(null);
  };

  return (
    <>
      {user ? (
        <>
          <HomePage user={user} onLogout={handleLogout} />
          <ChatWidget /> {/* Renderizar el ChatWidget cuando el usuario está logueado */}
        </>
      ) : (
        <AuthPage onLoginSuccess={handleLoginSuccess} />
      )}
    </>
  );
}

export default App;
