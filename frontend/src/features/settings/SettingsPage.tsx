import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Camera, Sun, Moon, Monitor, Bell, BellOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Button, Input } from '@/components/ui';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { useAuth } from '@/hooks/useAuth';
import { useUiStore } from '@/store/uiStore';
import { settingsApi } from './settingsApi';
import { getInitials, cn } from '@/lib/utils';
import type { ThemePreference } from '@/types/models';

type SettingsTab = 'profile' | 'security' | 'notifications' | 'appearance';

const profileSchema = z.object({
  name: z.string().min(2, 'Nome richiesto'),
  email: z.string().email('Email non valida'),
  timezone: z.string().min(1, 'Timezone richiesta'),
});

const passwordSchema = z
  .object({
    current_password: z.string().min(1, 'Password attuale richiesta'),
    password: z.string().min(8, 'Minimo 8 caratteri'),
    password_confirmation: z.string().min(8, 'Conferma password richiesta'),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: 'Le password non coincidono',
    path: ['password_confirmation'],
  });

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

const TABS: { id: SettingsTab; label: string }[] = [
  { id: 'profile', label: 'Profilo' },
  { id: 'security', label: 'Sicurezza' },
  { id: 'notifications', label: 'Notifiche' },
  { id: 'appearance', label: 'Apparenza' },
];

const TIMEZONES = [
  'Europe/Rome',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo',
  'UTC',
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { user, setUser } = useAuth();
  const { theme, setTheme } = useUiStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      timezone: user?.timezone ?? 'Europe/Rome',
    },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  const { mutate: saveProfile, isPending: savingProfile } = useMutation({
    mutationFn: (d: ProfileFormData) => settingsApi.updateProfile(d),
    onSuccess: () => toast.success('Profilo aggiornato'),
    onError: () => toast.error('Errore nel salvataggio'),
  });

  const { mutate: savePassword, isPending: savingPassword } = useMutation({
    mutationFn: (d: PasswordFormData) => settingsApi.updatePassword(d),
    onSuccess: () => {
      toast.success('Password aggiornata');
      passwordForm.reset();
    },
    onError: () => toast.error('Password attuale non corretta'),
  });

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await settingsApi.uploadAvatar(file);
      if (user) setUser({ ...user, avatar: res.data.avatar });
      toast.success('Avatar aggiornato');
    } catch {
      toast.error('Errore nel caricamento avatar');
    }
  }

  const themeOptions: { value: ThemePreference; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: 'Chiaro', icon: <Sun size={18} /> },
    { value: 'dark', label: 'Scuro', icon: <Moon size={18} /> },
    { value: 'system', label: 'Sistema', icon: <Monitor size={18} /> },
  ];

  return (
    <PageWrapper title="Impostazioni" description="Gestisci il tuo account e le preferenze">
      <div className="flex gap-6">
        {/* Tab sidebar */}
        <nav className="flex flex-col gap-0.5 w-44 shrink-0">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-3 py-2 rounded-lg text-sm font-medium text-left transition-colors',
                activeTab === tab.id
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-400'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Tab content */}
        <div className="flex-1 max-w-xl">
          <ErrorBoundary>
            {activeTab === 'profile' && (
              <div className="bg-white dark:bg-gray-900 rounded-card shadow-card p-6 space-y-6">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Informazioni profilo
                </h2>

                {/* Avatar */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-brand-600 flex items-center justify-center text-white text-xl font-semibold">
                        {getInitials(user?.name ?? 'U')}
                      </div>
                    )}
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center shadow-sm"
                    >
                      <Camera size={12} className="text-gray-600 dark:text-gray-400" />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarChange}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {user?.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {user?.roles[0] ?? 'viewer'}
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={profileForm.handleSubmit((d) => saveProfile(d))}
                  className="space-y-4"
                  noValidate
                >
                  <Input
                    label="Nome completo"
                    error={profileForm.formState.errors.name?.message}
                    {...profileForm.register('name')}
                  />
                  <Input
                    label="Email"
                    type="email"
                    error={profileForm.formState.errors.email?.message}
                    {...profileForm.register('email')}
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Timezone
                    </label>
                    <select
                      className="block w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      {...profileForm.register('timezone')}
                    >
                      {TIMEZONES.map((tz) => (
                        <option key={tz} value={tz}>
                          {tz}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Button type="submit" variant="primary" loading={savingProfile}>
                    Salva modifiche
                  </Button>
                </form>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="bg-white dark:bg-gray-900 rounded-card shadow-card p-6 space-y-6">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Cambia password
                </h2>
                <form
                  onSubmit={passwordForm.handleSubmit((d) => savePassword(d))}
                  className="space-y-4"
                  noValidate
                >
                  <Input
                    label="Password attuale"
                    type="password"
                    error={passwordForm.formState.errors.current_password?.message}
                    {...passwordForm.register('current_password')}
                  />
                  <Input
                    label="Nuova password"
                    type="password"
                    error={passwordForm.formState.errors.password?.message}
                    {...passwordForm.register('password')}
                  />
                  <Input
                    label="Conferma password"
                    type="password"
                    error={passwordForm.formState.errors.password_confirmation?.message}
                    {...passwordForm.register('password_confirmation')}
                  />
                  <Button type="submit" variant="primary" loading={savingPassword}>
                    Aggiorna password
                  </Button>
                </form>

                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Autenticazione a due fattori
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                    Funzionalità disponibile nella prossima versione.
                  </p>
                  <Button variant="secondary" size="sm" disabled>
                    Attiva 2FA
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="bg-white dark:bg-gray-900 rounded-card shadow-card p-6 space-y-6">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Preferenze notifiche
                </h2>
                <div className="space-y-4">
                  {[
                    { label: 'Notifiche eventi critici', description: 'Ricevi notifiche per eventi severity critical' },
                    { label: 'Report completati', description: 'Notifica quando un report è pronto per il download' },
                    { label: 'Aggiornamenti settimanali', description: 'Riepilogo settimanale delle metriche' },
                    { label: 'Nuovi utenti', description: 'Notifica quando un utente si registra' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {item.label}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {item.description}
                        </p>
                      </div>
                      <button
                        onClick={() => setNotificationsEnabled((v) => !v)}
                        className={cn(
                          'relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors',
                          notificationsEnabled
                            ? 'bg-brand-600'
                            : 'bg-gray-200 dark:bg-gray-700',
                        )}
                      >
                        <span
                          className={cn(
                            'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition',
                            notificationsEnabled ? 'translate-x-4' : 'translate-x-0',
                          )}
                        />
                      </button>
                    </div>
                  ))}
                </div>
                {notificationsEnabled ? (
                  <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                    <Bell size={16} /> Notifiche attive
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <BellOff size={16} /> Notifiche disattivate
                  </div>
                )}
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="bg-white dark:bg-gray-900 rounded-card shadow-card p-6 space-y-6">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Tema dell'interfaccia
                </h2>
                <div className="grid grid-cols-3 gap-3">
                  {themeOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setTheme(option.value);
                        void settingsApi.updatePreferences({ theme: option.value });
                        toast.success(`Tema ${option.label} attivato`);
                      }}
                      className={cn(
                        'flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors',
                        theme === option.value
                          ? 'border-brand-600 bg-brand-50 dark:bg-brand-950'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600',
                      )}
                    >
                      <span
                        className={
                          theme === option.value
                            ? 'text-brand-600 dark:text-brand-400'
                            : 'text-gray-500 dark:text-gray-400'
                        }
                      >
                        {option.icon}
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          theme === option.value
                            ? 'text-brand-700 dark:text-brand-300'
                            : 'text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {option.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </ErrorBoundary>
        </div>
      </div>
    </PageWrapper>
  );
}
