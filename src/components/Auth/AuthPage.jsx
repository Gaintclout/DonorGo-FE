import { useSearchParams } from 'react-router-dom';
import RegisterPage from './RegisterPage';
import LoginPage from './LoginPage';

const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode');

  // Show register page if mode is 'register', otherwise show login
  if (mode === 'register') {
    return <RegisterPage />;
  }

  return <LoginPage />;
};

export default AuthPage;
