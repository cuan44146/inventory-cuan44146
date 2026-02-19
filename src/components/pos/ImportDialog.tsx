import React, { useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Upload } from 'lucide-react';
import { importFromExcel, ExcelData } from '@/lib/excel';

interface ImportDialogProps {
  open: boolean;
  onClose: () => void;
  onImport: (data: ExcelData) => void;
}

export const ImportDialog: React.FC<ImportDialogProps> = ({ open, onClose, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = React.useState<string>('');
  const [loading, setLoading] = React.useState(false);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');
    setLoading(true);

    try {
      const data = await importFromExcel(file);
      onImport(data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import file');
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-[#1a1d29] border-[#2a2f3d] text-[#f8f9fa]">
        <DialogHeader>
          <DialogTitle className="font-space text-[#f8f9fa]">Import Data from Excel</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Alert className="bg-blue-500/10 border-[#0066ff] text-[#0066ff]">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Select an Excel file (.xlsx) exported from POS System
            </AlertDescription>
          </Alert>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileSelect}
            className="hidden"
          />

          {error && (
            <Alert className="bg-red-500/10 border-red-500 text-red-400">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            onClick={handleBrowseClick}
            disabled={loading}
            className="w-full bg-[#0066ff] hover:bg-blue-600 text-[#f8f9fa] font-space"
          >
            <Upload className="h-4 w-4 mr-2" />
            {loading ? 'Importing...' : 'Select Excel File'}
          </Button>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            className="border-[#2a2f3d] bg-[#1a1d29] hover:bg-[#2a2f3d] text-[#f8f9fa] font-space"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
