import { API, clearAuth } from 'utils/api';
import React, { useEffect, useCallback, createContext, useState } from 'react';
import { LOGIN } from 'store/actions';
import { useDispatch } from 'react-redux';

export const UserContext = createContext();

const UserProvider = ({ children }) => {
  const dispatch = useDispatch();
  const [isUserLoaded, setIsUserLoaded] = useState(false);

  const loadUser = useCallback(async () => {
    try {
      if (localStorage.getItem('d1easytrans_auth') || localStorage.getItem('user')) {
        const response = await API.get('/api/user/self', { disableErrorToast: true });
        if (response.data?.success && response.data.data) {
          dispatch({ type: LOGIN, payload: response.data.data });
        } else {
          clearAuth();
        }
      }
    } catch (_) {
      clearAuth();
    } finally {
      setIsUserLoaded(true);
    }
  }, [dispatch]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return <UserContext.Provider value={{ loadUser, isUserLoaded }}> {children} </UserContext.Provider>;
};

export default UserProvider;
