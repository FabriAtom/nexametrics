import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { authApi } from './authApi';
import type { AxiosError } from 'axios';
import type { ApiError } from '@/types/api';

const loginSchema = z.object({
  email: z.string().email('Email non valida'),
  password: z.string().min(8, 'Minimo 8 caratteri'),
  remember: z.boolean(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, setUser, setToken, setLoading } = useAuth();
  const from = (location.state as { from?: { pathname: string } })?.from
    ?.pathname ?? '/dashboard';

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: false },
  });

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
  }, [isAuthenticated, navigate, from]);

  async function onSubmit(formData: LoginFormData) {
    try {
      setLoading(true);
      const response = await authApi.login(formData);
      if (response.token) setToken(response.token);
      setUser(response.user);
      navigate(from, { replace: true });
    } catch (err) {
      const axiosError = err as AxiosError<ApiError>;
      const status = axiosError.response?.status;
      const message = axiosError.response?.data?.message;

      if (status === 422 && axiosError.response?.data.errors) {
        const serverErrors = axiosError.response.data.errors;
        if (serverErrors.email) setError('email', { message: serverErrors.email[0] });
        if (serverErrors.password) setError('password', { message: serverErrors.password[0] });
      } else if (status === 403) {
        toast.error('Account disattivato. Contatta il supporto.');
      } else {
        toast.error(message ?? 'Credenziali non valide');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center">
              <BarChart3 size={20} className="text-white" />
            </div>
            <span className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              NexaMetrics
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Accedi al tuo account
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Inserisci le tue credenziali per continuare
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-card shadow-card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="nome@azienda.com"
              leftIcon={<Mail size={16} />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              leftIcon={<Lock size={16} />}
              error={errors.password?.message}
              {...register('password')}
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                  {...register('remember')}
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Ricordami
                </span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
              >
                Password dimenticata?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              className="w-full"
            >
              Accedi
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          Demo:{' '}
          <span className="font-medium text-gray-700 dark:text-gray-300">
            admin@nexametrics.io
          </span>{' '}
          /{' '}
          <span className="font-medium text-gray-700 dark:text-gray-300">
            password
          </span>
        </p>
      </div>
    </div>
  );
}
