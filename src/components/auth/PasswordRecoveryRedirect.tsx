import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

// Read once at load, before the Supabase client consumes and clears the hash.
const arrivedViaRecoveryLink = window.location.hash.includes('type=recovery');

// A password reset email signs the user in with a temporary session. Wherever
// that link lands, send them to the page where they choose a new password.
const PasswordRecoveryRedirect = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const goToReset = () => navigate('/reset-password', { replace: true });

    if (arrivedViaRecoveryLink) {
      // getSession resolves only after the client has finished reading the link
      supabase.auth.getSession().then(goToReset);
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') goToReset();
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  return null;
};

export default PasswordRecoveryRedirect;
