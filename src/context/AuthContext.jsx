import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [txPaymentToken, setTxPaymentTokenState] = useState(null);
  const [accessToken, setAccessTokenState] = useState(null);

  // Load tokens from sessionStorage on mount
  useEffect(() => {
    const storedTxToken = sessionStorage.getItem('txPaymentToken');
    const storedAccessToken = sessionStorage.getItem('accessToken');
    if (storedTxToken) {
      setTxPaymentTokenState(storedTxToken);
    }
    if (storedAccessToken) {
      setAccessTokenState(storedAccessToken);
    }
  }, []);

  // Sync TX_PAYMENT token to sessionStorage whenever it changes
  useEffect(() => {
    if (txPaymentToken) {
      sessionStorage.setItem('txPaymentToken', txPaymentToken);
    } else {
      sessionStorage.removeItem('txPaymentToken');
    }
  }, [txPaymentToken]);

  // Sync ACCESS token to sessionStorage whenever it changes
  useEffect(() => {
    if (accessToken) {
      sessionStorage.setItem('accessToken', accessToken);
    } else {
      sessionStorage.removeItem('accessToken');
    }
  }, [accessToken]);

  const setTxPaymentToken = (token) => {
    setTxPaymentTokenState(token);
  };

  const setAccessToken = (token) => {
    setAccessTokenState(token);
  };

  const clearToken = () => {
    setTxPaymentTokenState(null);
    sessionStorage.removeItem('txPaymentToken');
  };

  const clearAccessToken = () => {
    setAccessTokenState(null);
    sessionStorage.removeItem('accessToken');
  };

  const clearAllTokens = () => {
    setTxPaymentTokenState(null);
    setAccessTokenState(null);
    sessionStorage.removeItem('txPaymentToken');
    sessionStorage.removeItem('accessToken');
  };

  const value = {
    txPaymentToken,
    setTxPaymentToken,
    accessToken,
    setAccessToken,
    clearToken,
    clearAccessToken,
    clearAllTokens,
    isAuthenticated: !!accessToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
