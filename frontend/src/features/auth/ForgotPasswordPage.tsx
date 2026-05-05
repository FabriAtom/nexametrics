import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Input } from '@/components/ui';
import { authApi } from './authApi';

const schema = z.object({
  email: z.string().email('Email non valida'),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    try {
      const message = await authApi.forgotPassword(data);
      toast.success(message);
    } catch {
      toast.error('Errore nell\'invio email. Riprova.');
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
            Recupera password
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Inserisci la tua email e ti invieremo un link di reset
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-card shadow-card p-8">
          {isSubmitSuccessful ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Mail size={24} className="text-green-600" />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Controlla la tua email. Se l'account esiste riceverai le istruzioni entro pochi minuti.
              </p>
            </div>
          ) : (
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
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isSubmitting}
                className="w-full"
              >
                Invia link di reset
              </Button>
            </form>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <ArrowLeft size={14} />
            Torna al login
          </Link>
        </div>
      </div>
    </div>
  );
}
