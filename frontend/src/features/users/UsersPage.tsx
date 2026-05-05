import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { Button, Badge, Modal, ModalFooter, Input } from '@/components/ui';
import { usersApi } from './usersApi';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDate, formatRelativeTime, getInitials } from '@/lib/utils';
import type { User } from '@/types/models';
import type { Role } from '@/types/auth';
import type { Column } from '@/components/shared/DataTable';

const inviteSchema = z.object({
  email: z.string().email('Email non valida'),
  role: z.enum(['admin', 'manager', 'viewer']),
});
type InviteFormData = z.infer<typeof inviteSchema>;

const roleBadgeVariant: Record<Role, 'info' | 'success' | 'warning' | 'danger' | 'neutral'> = {
  super_admin: 'danger',
  admin: 'warning',
  manager: 'info',
  viewer: 'neutral',
};

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showInvite, setShowInvite] = useState(false);
  const debouncedSearch = useDebounce(search, 400);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, debouncedSearch],
    queryFn: () => usersApi.list({ page, search: debouncedSearch }),
  });

  const { mutate: toggleActive } = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) =>
      usersApi.update(id, { is_active }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['users'] });
      toast.success('Utente aggiornato');
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InviteFormData>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { role: 'viewer' },
  });

  async function onInvite(formData: InviteFormData) {
    try {
      await usersApi.invite(formData);
      toast.success(`Invito inviato a ${formData.email}`);
      void qc.invalidateQueries({ queryKey: ['users'] });
      setShowInvite(false);
      reset();
    } catch {
      toast.error('Errore nell\'invio dell\'invito');
    }
  }

  const columns: Column<Record<string, unknown>>[] = [
    {
      key: 'name',
      label: 'Utente',
      render: (_v, row) => {
        const user = row as unknown as User;
        return (
          <div className="flex items-center gap-3">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
                {getInitials(user.name)}
              </div>
            )}
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">
                {user.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {user.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'roles',
      label: 'Ruolo',
      render: (_v, row) => {
        const user = row as unknown as User;
        const role = user.roles[0] ?? 'viewer';
        return (
          <Badge variant={roleBadgeVariant[role]}>{role}</Badge>
        );
      },
    },
    {
      key: 'is_active',
      label: 'Stato',
      render: (v) => (
        <Badge variant={v ? 'success' : 'neutral'} dot>
          {v ? 'Attivo' : 'Disattivo'}
        </Badge>
      ),
    },
    {
      key: 'last_login_at',
      label: 'Ultimo accesso',
      render: (v) =>
        v ? formatRelativeTime(String(v)) : <span className="text-gray-400">Mai</span>,
    },
    {
      key: 'created_at',
      label: 'Registrato',
      render: (v) => formatDate(String(v)),
    },
    {
      key: 'id',
      label: 'Azioni',
      render: (_v, row) => {
        const user = row as unknown as User;
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              toggleActive({ id: user.id, is_active: !user.is_active })
            }
            className={
              user.is_active
                ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                : 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
            }
          >
            {user.is_active ? 'Disattiva' : 'Attiva'}
          </Button>
        );
      },
    },
  ];

  return (
    <PageWrapper
      title="Gestione Utenti"
      description="Amministra gli utenti, ruoli e permessi"
      actions={
        <Button
          variant="primary"
          size="sm"
          leftIcon={<UserPlus size={14} />}
          onClick={() => setShowInvite(true)}
        >
          Invita Utente
        </Button>
      }
    >
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            placeholder="Cerca per nome o email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      <ErrorBoundary>
        <DataTable
          columns={columns}
          data={(data?.data ?? []) as unknown as Record<string, unknown>[]}
          isLoading={isLoading}
          pagination={data?.meta?.pagination}
          onPageChange={setPage}
          emptyTitle="Nessun utente trovato"
          emptyDescription="Prova con un termine di ricerca diverso o invita un nuovo utente"
        />
      </ErrorBoundary>

      <Modal
        open={showInvite}
        onClose={() => { setShowInvite(false); reset(); }}
        title="Invita Utente"
        description="L'utente riceverà un'email con il link di accesso"
        size="sm"
      >
        <form onSubmit={handleSubmit(onInvite)} className="space-y-4" noValidate>
          <Input
            label="Email"
            type="email"
            placeholder="utente@azienda.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Ruolo
            </label>
            <select
              className="block w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
              {...register('role')}
            >
              <option value="viewer">Viewer</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <ModalFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setShowInvite(false); reset(); }}
            >
              Annulla
            </Button>
            <Button type="submit" variant="primary" loading={isSubmitting}>
              Invia Invito
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </PageWrapper>
  );
}
