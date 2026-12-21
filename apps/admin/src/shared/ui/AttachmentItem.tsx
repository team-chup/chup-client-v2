import { Badge, Button } from '@chup/ui';
import { FileText, X } from 'lucide-react';

interface AttachmentItemProps {
  fileName: string;
  label: '기존' | '새 파일';
  onRemove: () => void;
}

const AttachmentItem = ({ fileName, label, onRemove }: AttachmentItemProps) => (
  <div className="flex min-w-0 items-center gap-3 rounded-xl border p-3">
    <div className="bg-primary/10 text-primary shrink-0 rounded-lg p-2">
      <FileText className="size-4" />
    </div>
    <p className="min-w-0 flex-1 truncate text-sm font-medium">{fileName}</p>
    <Badge variant="secondary">{label}</Badge>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onRemove}
      aria-label={`${fileName} 삭제`}
    >
      <X />
    </Button>
  </div>
);

export default AttachmentItem;
