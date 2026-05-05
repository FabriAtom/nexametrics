import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui';
import toast from 'react-hot-toast';

interface ExportButtonProps {
  onExport: () => Promise<void>;
  label?: string;
}

export function ExportButton({ onExport, label = 'Esporta CSV' }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  async function handleExport() {
    setIsExporting(true);
    try {
      await onExport();
      toast.success('Export completato');
    } catch {
      toast.error('Errore durante l\'export');
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      loading={isExporting}
      leftIcon={<Download size={14} />}
      onClick={handleExport}
    >
      {label}
    </Button>
  );
}
