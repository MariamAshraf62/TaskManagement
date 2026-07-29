import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/features/auth/api/auth.api';
import { useAuth } from '@/store/AuthContext';
import { getErrorMessage } from '@/api/axios';
import { LoginSchema, RegisterSchema } from '@/features/auth/schemas';

export function useLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (values: LoginSchema) => authApi.login(values),
    onSuccess: ({ token, user }) => {
      login(token, user);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}.`);
      navigate('/dashboard');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useRegister() {
  const { login } = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (values: RegisterSchema) => authApi.register(values),
    onSuccess: ({ token, user }) => {
      login(token, user);
      toast.success('Account created. Welcome to Flowboard!');
      navigate('/dashboard');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
