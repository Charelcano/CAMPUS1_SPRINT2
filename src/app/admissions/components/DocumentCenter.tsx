import { useState, useRef } from "react";
import type { RequirementItem, SchoolLevel, ApplicantType } from "../types/admissions.types";
import { uploadApplicantDocument, logEvent } from "../services/admissions.service";

type DocStatus = "not_uploaded" | "submitted" | "approved" | "rejected";

interface DocState {
  status: DocStatus;
  fileName: string | null;
  fileUrl: string | null;
  submittedAt: string | null;
}

const STATUS_CONFIG: Record<DocStatus, { label: string; bg: string; text: string; dot: string }> = {
  not_uploaded: { label: "Not Uploaded", bg: "bg-gray-100", text: "text-gray-500", dot: "bg-gray-400" },
  submitted:    { label: "Submitted",    bg: "bg-blue-50",  text: "text-blue-600", dot: "bg-blue-500" },
  approved:     { label: "Approved",     bg: "bg-green-50", text: "text-green-600",dot: "bg-green-500" },
  rejected:     { label: "Rejected",     bg: "bg-red-50",   text: "text-red-600",  dot: "bg-red-500" },
};

interface DocCardProps {
  req: RequirementItem;
  state: DocState;
  schoolLevel: SchoolLevel;
  applicantType: ApplicantType;
  applicantId: string;
  onUpdated: (id: string, s: DocState) => void;
}

function DocCard({ req, state, schoolLevel, applicantType, applicantId, onUpdated }: DocCardProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cfg = STATUS_CONFIG[state.status];

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true); setError(null);
    const res = await uploadApplicantDocument({ applicant_id: applicantId, document_name: req.name, file, school_level: schoolLevel, applicant_type: applicantType });
    setLoading(false);
    if (res.error) { setError(res.error.message); }
    else {
      const ev = state.status !== "not_uploaded" ? "document_replaced" : "document_uploaded";
      await logEvent(ev, schoolLevel, applicantType, { document_name: req.name });
      onUpdated(req.id, { status: "submitted", fileName: file.name, fileUrl: res.data!.file_url, submittedAt: new Date().toLocaleDateString("en-PH") });
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className={`bg-white rounded-xl border-2 p-4 transition-all ${state.status === "approved" ? "border-green-200" : state.status === "rejected" ? "border-red-200" : state.status === "submitted" ? "border-blue-200" : "border-gray-200"}`}>
      {/* Top row: name + status badge */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-sm font-semibold text-gray-800">{req.name}</span>
            {req.required && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-semibold">REQ</span>}
          </div>
          <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{req.description}</p>
        </div>
        <span className={`flex-shrink-0 inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full ${cfg.bg} ${cfg.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
          {cfg.label}
        </span>
      </div>

      {/* Uploaded file info */}
      {state.fileName && (
        <div className="mt-2 mb-3 flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-700 truncate">{state.fileName}</p>
            {state.submittedAt && <p className="text-[10px] text-gray-400">Submitted {state.submittedAt}</p>}
          </div>
          {state.fileUrl && (
            <a href={state.fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[#F59E0B] font-medium flex-shrink-0">View</a>
          )}
        </div>
      )}

      {error && <p className="text-xs text-red-500 mb-2">{error}</p>}

      {/* Upload button */}
      <input ref={inputRef} type="file" id={`file-${req.id}`} className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFile} />
      <label
        htmlFor={`file-${req.id}`}
        className={`flex items-center justify-center gap-2 w-full h-10 rounded-xl text-sm font-semibold cursor-pointer transition-all ${
          loading ? "bg-gray-100 text-gray-400 cursor-wait"
          : state.status !== "not_uploaded" ? "bg-[#FFFBEB] text-[#F59E0B] border-2 border-[#F59E0B]"
          : "bg-[#F59E0B] text-white active:bg-[#D97706]"
        }`}
      >
        {loading ? (
          <><svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"/><path fill="currentColor" className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Uploading...</>
        ) : state.status !== "not_uploaded" ? (
          <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>Replace File</>
        ) : (
          <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>Upload File</>
        )}
      </label>
    </div>
  );
}

interface Props {
  requirements: RequirementItem[];
  schoolLevel: SchoolLevel;
  applicantType: ApplicantType;
  applicantId: string;
}

export function DocumentCenter({ requirements, schoolLevel, applicantType, applicantId }: Props) {
  const [docStates, setDocStates] = useState<Record<string, DocState>>(() =>
    Object.fromEntries(requirements.map((r) => [r.id, { status: "not_uploaded" as DocStatus, fileName: null, fileUrl: null, submittedAt: null }]))
  );

  const handleUpdated = (id: string, s: DocState) => setDocStates((prev) => ({ ...prev, [id]: s }));

  const uploaded = Object.values(docStates).filter((s) => s.status !== "not_uploaded").length;
  const reqCount = requirements.filter((r) => r.required).length;
  const reqUploaded = requirements.filter((r) => r.required && docStates[r.id]?.status !== "not_uploaded").length;
  const pct = requirements.length ? Math.round((uploaded / requirements.length) * 100) : 0;

  return (
    <div className="space-y-3">
      {/* Progress Summary Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-semibold text-gray-600">Upload Progress</span>
          <span className="text-xs font-bold text-[#F59E0B]">{uploaded}/{requirements.length} files</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2.5 mb-2">
          <div className="bg-[#F59E0B] h-2.5 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        {reqUploaded < reqCount ? (
          <p className="text-xs text-red-500 font-medium">{reqCount - reqUploaded} required document(s) pending</p>
        ) : (
          <p className="text-xs text-green-600 font-medium flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
            All required documents submitted
          </p>
        )}
      </div>

      {/* Document Cards */}
      {requirements.map((req) => (
        <DocCard
          key={req.id}
          req={req}
          state={docStates[req.id] ?? { status: "not_uploaded", fileName: null, fileUrl: null, submittedAt: null }}
          schoolLevel={schoolLevel}
          applicantType={applicantType}
          applicantId={applicantId}
          onUpdated={handleUpdated}
        />
      ))}

      {requirements.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">📄</div>
          <p className="text-sm">No requirements found for this selection.</p>
        </div>
      )}
    </div>
  );
}
