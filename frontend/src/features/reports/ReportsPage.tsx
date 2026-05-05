import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Download, Trash2, RefreshCw, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Button, Badge, Modal, ModalFooter, Input } from '@/components/ui';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { reportsApi } from './reportsApi';
import { formatDate } from '@/lib/utils';
import type { Report } from '@/types/models';

const createSchema = z.object({
  name: z.string().min(2, 'Nome richiesto'),
  type: z.enum(['daily', 'weekly', 'monthly', 'custom']),
  format: z.enum(['csv', 'pdf']),
  from: z.string().min(1, 'Data inizio richiesta'),
  to: z.string().min(1, 'Data fine richiesta'),
});

type CreateFormData = z.infer<typeof createSchema>;

const statusConfig: Record<Report['status'], { label: string; variant: 'info' | 'success' | 'warning' | 'danger' | 'neutral' }> = {
  pending: { label: 'In attesa', variant: 'neutral' },
  processing: { label: 'In elaborazione', variant: 'info' },
  ready: { label: 'Pronto', variant: 'success' },
  failed: { label: 'Errore', variant: 'danger' },
};

function ReportRow({
  report,
  onDownload,
  onDelete,
  onRetry,
}: {
  report: Report;
  onDownload: (id: number) => void;
  onDelete: (id: number) => void;
  onRetry: (id: number) => void;
}) {
  const config = statusConfig[report.status];

  return (
    <div className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
          {report.name}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          {report.type} · Creato il {formatDate(report.created_at)}
        </p>
      </div>

      <Badge variant={config.variant}>
        {report.status === 'processing' && (
          <Loader2 size={10} className="animate-spin mr-1" />
        )}
        {config.label}
      </Badge>

      <div className="flex items-center gap-1">
        {report.status === 'ready' && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Download size={14} />}
            onClick={() => onDownload(report.id)}
          >
            Scarica
          </Button>
        )}
        {report.status === 'failed' && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<RefreshCw size={14} />}
            onClick={() => onRetry(report.id)}
          >
            Riprova
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(report.id)}
          className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
        >
          <Trash2 size={14} />
        </Button>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [page, _setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [pollingIds, setPollingIds] = useState<Set<number>>(new Set());
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['reports', page],
    queryFn: () => reportsApi.list(page),
    refetchInterval: pollingIds.size > 0 ? 5000 : false,
  });

  // Track processing reports for polling
  useEffect(() => {
    const processing = (data?.data ?? [])
      .filter((r) => r.status === 'processing' || r.status === 'pending')
      .map((r) => r.id);
    setPollingIds(new Set(processing));
  }, [data]);

  const { mutate: deleteReport } = useMutation({
    mutationFn: (id: number) => reportsApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['reports'] });
      toast.success('Report eliminato');
    },
    onError: () => toast.error('Errore nell\'eliminazione'),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
    defaultValues: { type: 'monthly', format: 'csv' },
  });

  async function onCreateReport(formData: CreateFormData) {
    try {
      await reportsApi.create({
        name: formData.name,
        type: formData.type,
        format: formData.format,
        filters: { from: formData.from, to: formData.to },
      });
      void qc.invalidateQueries({ queryKey: ['reports'] });
      toast.success('Report in generazione...');
      setShowCreate(false);
      reset();
    } catch {
      toast.error('Errore nella creazione del report');
    }
  }

  return (
    <PageWrapper
      title="Reports"
      description="Genera e scarica report personalizzati"
      actions={
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus size={14} />}
          onClick={() => setShowCreate(true)}
        >
          Nuovo Report
        </Button>
      }
    >
      <ErrorBoundary>
        <div className="bg-white dark:bg-gray-900 rounded-card shadow-card overflow-hidden">
          <div className="border-b border-gray-200 dark:border-gray-700 px-5 py-3">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {data?.meta?.pagination?.total ?? 0} report totali
            </p>
          </div>

          {isLoading ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 px-5 py-4 animate-pulse flex gap-4">
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded" />
                </div>
              ))}
            </div>
          ) : (data?.data ?? []).length === 0 ? (
            <EmptyState
              title="Nessun report"
              description="Crea il tuo primo report personalizzato"
              action={{ label: 'Nuovo Report', onClick: () => setShowCreate(true) }}
            />
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {(data?.data ?? []).map((report) => (
                <ReportRow
                  key={report.id}
                  report={report}
                  onDownload={(id) => void reportsApi.download(id)}
                  onDelete={(id) => deleteReport(id)}
                  onRetry={() => void qc.invalidateQueries({ queryKey: ['reports'] })}
                />
              ))}
            </div>
          )}
        </div>
      </ErrorBoundary>

      {/* Create Report Modal */}
      <Modal
        open={showCreate}
        onClose={() => { setShowCreate(false); reset(); }}
        title="Nuovo Report"
        description="Configura e genera un report personalizzato"
        size="md"
      >
        <form onSubmit={handleSubmit(onCreateReport)} className="space-y-4" noValidate>
          <Input
            label="Nome report"
            placeholder="Es. Report mensile revenue"
            error={errors.name?.message}
            {...register('name')}
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Tipo
              </label>
              <select
                className="block w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                {...register('type')}
              >
                <option value="daily">Giornaliero</option>
                <option value="weekly">Settimanale</option>
                <option value="monthly">Mensile</option>
                <option value="custom">Personalizzato</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Formato
              </label>
              <select
                className="block w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                {...register('format')}
              >
                <option value="csv">CSV</option>
                <option value="pdf">PDF</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Dal"
              type="date"
              error={errors.from?.message}
              {...register('from')}
            />
            <Input
              label="Al"
              type="date"
              error={errors.to?.message}
              {...register('to')}
            />
          </div>

          <ModalFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setShowCreate(false); reset(); }}
            >
              Annulla
            </Button>
            <Button type="submit" variant="primary" loading={isSubmitting}>
              Genera Report
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </PageWrapper>
  );
}
