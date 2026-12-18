import React, { useId, useState, useRef, useEffect } from "react";
import { Attachment } from "../types";
import { ConfirmModal } from "./ConfirmModal";
import {
  FileText,
  Image as ImageIcon,
  FileSpreadsheet,
  FileCode,
  Download,
  Trash2,
  Paperclip,
  UploadCloud,
  Eye,
  X,
  File,
  ZoomIn,
  ZoomOut,
  Table,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import { formatFileSize } from "../utils/fileUtils";
import { api } from "../services/api";

interface Props {
  attachments: Attachment[];
  onChange: (attachments: Attachment[]) => void;
  specialistName: string;
  title?: string;
  readOnly?: boolean;
  /** Whether to show delete button for attachment (default: !readOnly) */
  canRemove?: boolean;
  compact?: boolean;
  defaultExpanded?: boolean;
}

function getAttachmentIcon(type: string) {
  switch (type) {
    case "pdf":
      return <FileText className="w-5 h-5 text-rose-600" />;
    case "image":
      return <ImageIcon className="w-5 h-5 text-emerald-600" />;
    case "excel":
      return <FileSpreadsheet className="w-5 h-5 text-emerald-700" />;
    case "text":
      return <FileCode className="w-5 h-5 text-blue-600" />;
    default:
      return <File className="w-5 h-5 text-slate-500" />;
  }
}

function getAttachmentBadgeColor(type: string): string {
  switch (type) {
    case "pdf":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "image":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "excel":
      return "bg-teal-50 text-teal-700 border-teal-200";
    case "text":
      return "bg-blue-50 text-blue-700 border-blue-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}

function triggerLinkDownload(href: string, filename: string) {
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  link.target = "_blank";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function downloadAttachmentFile(att: Attachment) {
  if (!att.url && !att.dataUrl) {
    const sampleContent = "Plik: " + att.name + (att.description ? "\nOpis: " + att.description : "");
    const blob = new Blob([sampleContent], { type: "text/plain;charset=utf-8;" });
    triggerLinkDownload(URL.createObjectURL(blob), att.name);
    return;
  }
  if (att.dataUrl && !att.url) {
    triggerLinkDownload(att.dataUrl, att.name);
    return;
  }
  try {
    const downloadUrl = await api.attachments.getDownloadUrl(att);
    triggerLinkDownload(downloadUrl, att.name);
  } catch {
    triggerLinkDownload(att.dataUrl || att.url || "", att.name);
  }
}

function decodeBase64ToBuffer(dataUrl: string): ArrayBuffer {
  const base64Data = dataUrl.split("base64,")[1];
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function loadExcelPreviewData(
  attachment: Attachment,
  signal: AbortSignal
): Promise<{ headers: string[]; rows: any[][] } | null> {
  let input: ArrayBuffer | null = null;
  if (attachment.url) {
    const blob = await api.attachments.fetchBlob(attachment, { signal });
    input = await blob.arrayBuffer();
  } else if (attachment.dataUrl?.includes("base64,")) {
    input = decodeBase64ToBuffer(attachment.dataUrl);
  }

  if (signal.aborted || !input) return null;

  const { readSpreadsheetRows } = await import("../utils/spreadsheetUtils");
  const data = await readSpreadsheetRows(input, attachment.name);
  if (signal.aborted || data.length === 0) return null;

  return { headers: data[0].map(String), rows: data.slice(1, 15) };
}

function useAttachmentPreview(previewAttachment: Attachment | null) {
  const [excelPreviewData, setExcelPreviewData] = useState<{ headers: string[]; rows: any[][] } | null>(null);
  const [loadedBlobUrl, setLoadedBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!previewAttachment || previewAttachment.type === "excel" || previewAttachment.dataUrl) {
      return;
    }
    const controller = new AbortController();
    let objectUrl: string | null = null;

    api.attachments
      .fetchBlob(previewAttachment, { signal: controller.signal })
      .then((blob) => {
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setLoadedBlobUrl(objectUrl);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          console.warn("Could not fetch attachment blob for preview:", err);
        }
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setLoadedBlobUrl(null);
    };
  }, [previewAttachment]);

  useEffect(() => {
    if (previewAttachment?.type !== "excel") {
      return;
    }
    const controller = new AbortController();

    void loadExcelPreviewData(previewAttachment, controller.signal)
      .then((parsed) => {
        if (!controller.signal.aborted) setExcelPreviewData(parsed);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          console.warn("Could not parse excel data:", err);
          setExcelPreviewData(null);
        }
      });

    return () => {
      controller.abort();
      setExcelPreviewData(null);
    };
  }, [previewAttachment]);

  const activePreviewUrl = previewAttachment?.dataUrl || loadedBlobUrl || previewAttachment?.url || "";
  return { activePreviewUrl, excelPreviewData };
}

interface AttachmentCardProps {
  att: Attachment;
  allowRemove: boolean;
  onPreview: (att: Attachment) => void;
  onDownload: (att: Attachment, e: React.MouseEvent) => void;
  onRemove: (id: string, e: React.MouseEvent) => void;
}

const AttachmentCard: React.FC<AttachmentCardProps> = ({
  att,
  allowRemove,
  onPreview,
  onDownload,
  onRemove,
}) => (
  <div className="bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] hover:border-[#FFB200] dark:hover:border-[#FFB200] rounded-2xl p-3 shadow-xs hover:shadow-sm transition-[border-color,box-shadow] flex items-start justify-between gap-2.5 group">
    <button
      type="button"
      onClick={() => onPreview(att)}
      className="flex items-start space-x-2.5 min-w-0 flex-1 text-left cursor-pointer"
    >
      <div className="p-2 bg-slate-50 dark:bg-[#141312] rounded-xl shrink-0 group-hover:scale-105 transition-transform border border-slate-100 dark:border-[#2C2927]">
        {getAttachmentIcon(att.type)}
      </div>

      <div className="min-w-0">
        <div className="font-bold text-slate-900 dark:text-white truncate group-hover:text-[#FFB200] transition-colors text-xs" title={att.name}>
          {att.name}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
          <span className={`px-1.5 py-0.2 rounded font-bold border ${getAttachmentBadgeColor(att.type)}`}>
            {att.type.toUpperCase()}
          </span>
          <span>{formatFileSize(att.size)}</span>
          {att.uploadedBySpecialistName && (
            <>
              <span>&bull;</span>
              <span className="truncate max-w-[100px]">{att.uploadedBySpecialistName}</span>
            </>
          )}
        </div>
        {att.description && (
          <div className="text-[10px] text-slate-600 dark:text-slate-400 italic line-clamp-1 mt-1">
            {att.description}
          </div>
        )}
      </div>
    </button>

    <div className="flex items-center space-x-1 shrink-0">
      <button
        type="button"
        onClick={() => onPreview(att)}
        className="p-1.5 text-slate-400 hover:text-[#FFB200] hover:bg-slate-100 dark:hover:bg-[#2A2724] rounded-lg transition-colors cursor-pointer"
        title="Otwórz podgląd dokumentu"
      >
        <Eye className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={(e) => onDownload(att, e)}
        className="p-1.5 text-slate-400 hover:text-[#FFB200] hover:bg-slate-100 dark:hover:bg-[#2A2724] rounded-lg transition-colors cursor-pointer"
        title="Pobierz plik na dysk"
      >
        <Download className="w-4 h-4" />
      </button>

      {allowRemove && (
        <button
          type="button"
          onClick={(e) => onRemove(att.id, e)}
          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
          title="Usuń załącznik"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  </div>
);

interface AttachmentPreviewModalProps {
  previewAttachment: Attachment;
  activePreviewUrl: string;
  excelPreviewData: { headers: string[]; rows: any[][] } | null;
  zoomLevel: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onDownload: (att: Attachment, e?: React.MouseEvent) => void;
  onClose: () => void;
}

const AttachmentPreviewHeader: React.FC<{
  previewAttachment: Attachment;
  zoomLevel: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onDownload: (att: Attachment, e?: React.MouseEvent) => void;
  onClose: () => void;
}> = ({ previewAttachment, zoomLevel, onZoomIn, onZoomOut, onDownload, onClose }) => (
  <div className="bg-[#2D2A28] text-white p-4.5 flex items-center justify-between border-b border-[#3E3A37]">
    <div className="flex items-center space-x-3 truncate pr-3">
      <div className="p-2 bg-[#1E1C1A] rounded-xl border border-[#3E3A37]">
        {getAttachmentIcon(previewAttachment.type)}
      </div>
      <div className="truncate">
        <div className="flex items-center space-x-2">
          <h3 className="font-bold text-sm text-white truncate">{previewAttachment.name}</h3>
          <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold border ${getAttachmentBadgeColor(previewAttachment.type)}`}>
            {previewAttachment.type.toUpperCase()}
          </span>
        </div>
        <div className="text-[11px] text-slate-300 mt-0.5">
          Rozmiar: <strong>{formatFileSize(previewAttachment.size)}</strong> &bull; Dodano:{" "}
          {new Date(previewAttachment.uploadedAt).toLocaleDateString("pl-PL")}
          {previewAttachment.uploadedBySpecialistName && (
            <span> przez <strong>{previewAttachment.uploadedBySpecialistName}</strong></span>
          )}
        </div>
      </div>
    </div>

    <div className="flex items-center space-x-2 shrink-0">
      {previewAttachment.type === "image" && (
        <div className="hidden sm:flex items-center space-x-1 bg-[#1E1C1A] p-1 rounded-xl border border-[#3E3A37] mr-1">
          <button type="button" onClick={onZoomOut} className="p-1 text-slate-300 hover:text-white rounded cursor-pointer" title="Pomniejsz">
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] text-slate-300 font-mono px-1">{Math.round(zoomLevel * 100)}%</span>
          <button type="button" onClick={onZoomIn} className="p-1 text-slate-300 hover:text-white rounded cursor-pointer" title="Powiększ">
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={(e) => onDownload(previewAttachment, e)}
        className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-xs font-black shadow transition-colors cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Pobierz</span>
      </button>

      <button
        type="button"
        onClick={onClose}
        aria-label="Zamknij podgląd załącznika"
        className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-[#3E3A37] transition-colors cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  </div>
);

const AttachmentPreviewModal: React.FC<AttachmentPreviewModalProps> = ({
  previewAttachment,
  activePreviewUrl,
  excelPreviewData,
  zoomLevel,
  onZoomIn,
  onZoomOut,
  onDownload,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
    <div className="bg-white dark:bg-[#1E1C1A] rounded-3xl shadow-2xl border border-slate-200 dark:border-[#383431] w-full max-w-4xl overflow-hidden max-h-[92vh] flex flex-col">
      <AttachmentPreviewHeader
        previewAttachment={previewAttachment}
        zoomLevel={zoomLevel}
        onZoomIn={onZoomIn}
        onZoomOut={onZoomOut}
        onDownload={onDownload}
        onClose={onClose}
      />

      <div className="p-6 overflow-y-auto flex items-center justify-center bg-slate-100/70 dark:bg-[#141312] min-h-[350px] max-h-[70vh]">
        {previewAttachment.type === "image" && (
          <div className="w-full flex items-center justify-center overflow-auto p-2">
            <img
              src={activePreviewUrl}
              alt={previewAttachment.name}
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: "center" }}
              className="max-h-[58vh] max-w-full rounded-2xl object-contain shadow-lg transition-transform duration-150 border border-slate-200 dark:border-[#383431] bg-white dark:bg-[#1E1C1A]"
            />
          </div>
        )}

        {previewAttachment.type === "pdf" && (
          <div className="w-full h-full flex flex-col items-center">
            {previewAttachment.url || previewAttachment.dataUrl?.includes("application/pdf") ? (
              <iframe
                src={activePreviewUrl}
                title={previewAttachment.name}
                sandbox=""
                className="w-full h-[60vh] rounded-2xl border border-slate-200 dark:border-[#383431] shadow-sm bg-white dark:bg-[#1E1C1A]"
              />
            ) : (
              <div className="w-full max-w-2xl bg-white dark:bg-[#1E1C1A] rounded-2xl border border-slate-200 dark:border-[#383431] p-6 shadow-sm space-y-4 text-slate-800 dark:text-slate-200">
                <div className="flex items-center space-x-3 pb-3 border-b border-slate-100 dark:border-[#2C2927]">
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{previewAttachment.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Dokument PDF włączony do elektronicznej kartoteki</p>
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-[#141312] p-4 rounded-xl text-xs space-y-2 border border-slate-200 dark:border-[#2C2927]">
                  <div className="font-bold text-slate-700 dark:text-slate-300">Opis dokumentu:</div>
                  <p className={previewAttachment.description ? "text-slate-600 dark:text-slate-300 leading-relaxed" : "text-slate-400 dark:text-slate-500 italic leading-relaxed"}>
                    {previewAttachment.description || "Brak opisu dokumentu."}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-slate-400 dark:text-slate-500">Podgląd zintegrowany z czytnikiem dokumentów</span>
                  <button
                    type="button"
                    onClick={(e) => onDownload(previewAttachment, e)}
                    className="px-4 py-2 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-xs font-black shadow transition-colors inline-flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Pobierz pełny plik PDF ({formatFileSize(previewAttachment.size)})</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {previewAttachment.type === "excel" && (
          <div className="w-full max-w-3xl bg-white dark:bg-[#1E1C1A] rounded-2xl border border-slate-200 dark:border-[#383431] p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#2C2927]">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 rounded-xl">
                  <Table className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs">{previewAttachment.name}</h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">Podgląd tabeli arkusza kalkulacyjnego</p>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-bold px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/50">
                Arkusz 1
              </span>
            </div>

            {excelPreviewData && excelPreviewData.rows.length > 0 ? (
              <div className="overflow-x-auto border border-slate-200 dark:border-[#383431] rounded-xl shadow-2xs">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900 dark:bg-[#141312] text-white text-[11px] font-bold">
                      {excelPreviewData.headers.map((h, colIdx) => (
                        <th key={`${h || "col"}-${colIdx}`} className="py-2.5 px-3 border-r border-slate-800 dark:border-[#2C2927] last:border-r-0">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#2C2927] text-slate-700 dark:text-slate-300">
                    {excelPreviewData.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-[#252220]">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="py-2 px-3 border-r border-slate-100 dark:border-[#2C2927] last:border-r-0">
                            {String(cell || "—")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-50 dark:bg-[#141312] rounded-xl border border-slate-200 dark:border-[#2C2927] space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Brak danych tabelarycznych do wyświetlenia w podglądzie
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Pobierz plik, aby otworzyć pełną treść w programie Excel lub arkuszu kalkulacyjnym.
                </p>
              </div>
            )}
          </div>
        )}

        {previewAttachment.type !== "image" && previewAttachment.type !== "pdf" && previewAttachment.type !== "excel" && (
          <div className="w-full max-w-2xl bg-white dark:bg-[#1E1C1A] rounded-2xl border border-slate-200 dark:border-[#383431] p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-3 pb-3 border-b border-slate-100 dark:border-[#2C2927]">
              <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl">
                <FileCode className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">{previewAttachment.name}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Dokument tekstowy</p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-[#141312] p-4 rounded-xl text-xs space-y-2 border border-slate-200 dark:border-[#2C2927]">
              <div className="font-bold text-slate-700 dark:text-slate-300">Zawartość / opis dokumentu:</div>
              <p className={previewAttachment.description ? "text-slate-700 dark:text-slate-300 leading-relaxed font-mono whitespace-pre-wrap" : "text-slate-400 dark:text-slate-500 italic leading-relaxed"}>
                {previewAttachment.description || "Brak opisu dokumentu."}
              </p>
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={(e) => onDownload(previewAttachment, e)}
                className="px-4 py-2 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-xs font-black shadow transition-colors inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Pobierz plik ({formatFileSize(previewAttachment.size)})</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);

export const AttachmentsManager: React.FC<Props> = ({
  attachments,
  onChange,
  specialistName,
  title = "Załączniki i dokumentacja",
  readOnly = false,
  canRemove,
  compact: _compact = false,
  defaultExpanded,
}) => {
  const allowRemove = canRemove ?? !readOnly;
  const [isExpanded, setIsExpanded] = useState(defaultExpanded ?? attachments.length > 0);
  const [previewAttachment, setPreviewAttachment] = useState<Attachment | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadDescription, setUploadDescription] = useState("");
  const [zoomLevel, setZoomLevel] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const descriptionInputId = useId();

  const { activePreviewUrl, excelPreviewData } = useAttachmentPreview(previewAttachment);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const descriptionToSend = uploadDescription.trim() || undefined;
      const newAtts = await Promise.all(
        Array.from(files, (file) => api.attachments.upload(file, specialistName, descriptionToSend))
      );
      onChange([...attachments, ...newAtts]);
      setUploadDescription("");
    } catch (err) {
      console.error("Błąd podczas wgrywania pliku:", err);
      setUploadError("Wystąpił błąd podczas wgrywania pliku.");
      setTimeout(() => setUploadError(null), 4000);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = async (att: Attachment, e?: React.MouseEvent) => {
    e?.stopPropagation();
    await downloadAttachmentFile(att);
  };

  return (
    <div className="space-y-2.5 text-xs">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.xlsx,.xls,.csv,.doc,.docx,.txt"
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
      />

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          className="flex items-center space-x-2 text-left font-bold text-slate-800 dark:text-slate-200 hover:text-[#296B6E] dark:hover:text-[#FFB200] transition-colors cursor-pointer group py-1 select-none"
          aria-expanded={isExpanded}
        >
          <div className="p-1 rounded-lg bg-slate-100 dark:bg-[#252321] group-hover:bg-amber-100/60 dark:group-hover:bg-[#34302E] transition-colors shrink-0">
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-[#FFB200] transition-transform duration-200 ${
                isExpanded ? "rotate-0" : "-rotate-90"
              }`}
            />
          </div>
          <Paperclip className="w-4 h-4 text-[#296B6E] dark:text-[#FFB200] shrink-0" />
          <span className="text-xs">{title}</span>
          <span
            className={`text-[11px] px-2 py-0.2 rounded-full font-bold transition-colors ${
              attachments.length > 0
                ? "bg-[#FFB200]/25 text-amber-950 dark:bg-[#FFB200]/20 dark:text-[#FFDF06] border border-[#FFB200]/40"
                : "bg-slate-100 dark:bg-[#252321] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-[#383431]"
            }`}
          >
            {attachments.length}
          </span>
        </button>

        {!readOnly && (
          <button
            type="button"
            onClick={() => {
              setIsExpanded(true);
              fileInputRef.current?.click();
            }}
            className="flex items-center space-x-1 text-[#2D2A28] dark:text-[#FFB200] bg-amber-50 dark:bg-[#1E1C1A] hover:bg-amber-100 dark:hover:bg-[#2A2724] border border-amber-200 dark:border-[#383431] px-2.5 py-1 rounded-xl font-semibold transition-colors cursor-pointer text-xs shrink-0"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Dodaj plik</span>
          </button>
        )}
      </div>

      {isExpanded && (
        <div className="space-y-3 pt-1 animate-in fade-in duration-150">
          {uploadError && (
            <div className="flex items-center space-x-2 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-3.5 py-2 rounded-xl text-xs font-semibold animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {!readOnly && (
            <div className="space-y-2">
              <label
                htmlFor={descriptionInputId}
                className="block text-[11px] font-bold text-slate-700 dark:text-slate-300"
              >
                Opis załącznika (opcjonalnie)
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  id={descriptionInputId}
                  type="text"
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                  placeholder="Opis załącznika (opcjonalnie, np. orzeczenie, opinia, wniosek)..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-[#383431] bg-white dark:bg-[#1E1C1A] text-slate-900 dark:text-white placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-[#FFB200] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-xs font-black shadow-xs transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>{isUploading ? "Wgrywanie..." : "Wybierz plik"}</span>
                </button>
              </div>

              <div
                role="button"
                tabIndex={0}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  void handleFiles(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-[border-color,box-shadow] ${
                  isDragging
                    ? "border-[#FFB200] bg-[#FFB200]/10 scale-[0.99]"
                    : "border-slate-200 dark:border-[#383431] hover:border-[#FFB200] bg-slate-50/50 dark:bg-[#141312] hover:bg-[#FFB200]/5"
                }`}
              >
                <div className="flex flex-col items-center justify-center space-y-1">
                  <UploadCloud className="w-6 h-6 text-amber-600 dark:text-[#FFB200]" />
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {isUploading ? "Wgrywanie pliku..." : "Przeciągnij pliki tutaj lub kliknij, aby wybrać"}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Obsługiwane formaty: <strong>PDF</strong>, <strong>Obrazy (JPG, PNG)</strong>, <strong>Excel / CSV</strong>, <strong>Dokumenty tekstowe (DOCX, TXT)</strong>
                  </p>
                </div>
              </div>
            </div>
          )}

          {attachments.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {attachments.map((att) => (
                <AttachmentCard
                  key={att.id}
                  att={att}
                  allowRemove={allowRemove}
                  onPreview={setPreviewAttachment}
                  onDownload={handleDownload}
                  onRemove={(id, e) => {
                    e.stopPropagation();
                    setConfirmDeleteId(id);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {previewAttachment && (
        <AttachmentPreviewModal
          previewAttachment={previewAttachment}
          activePreviewUrl={activePreviewUrl}
          excelPreviewData={excelPreviewData}
          zoomLevel={zoomLevel}
          onZoomIn={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
          onZoomOut={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
          onDownload={handleDownload}
          onClose={() => {
            setPreviewAttachment(null);
            setZoomLevel(1);
          }}
        />
      )}

      {confirmDeleteId && (
        <ConfirmModal
          isOpen={Boolean(confirmDeleteId)}
          title="Usuwanie załącznika"
          variant="danger"
          confirmText="Usuń załącznik"
          description="Czy na pewno chcesz trwale usunąć ten załącznik?"
          onConfirm={() => {
            api.attachments.delete(confirmDeleteId).catch((err) => console.warn("Failed to delete attachment from server:", err));
            onChange(attachments.filter((a) => a.id !== confirmDeleteId));
            if (previewAttachment?.id === confirmDeleteId) setPreviewAttachment(null);
            setConfirmDeleteId(null);
          }}
          onClose={() => setConfirmDeleteId(null)}
        />
      )}
    </div>
  );
};
