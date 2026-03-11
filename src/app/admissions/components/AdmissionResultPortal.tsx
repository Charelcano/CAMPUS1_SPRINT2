import { useState, useEffect } from "react";
import type { AdmissionResult, SchoolLevel, ApplicantType } from "../types/admissions.types";
import { getApplicantAdmissionResult, logEvent } from "../services/admissions.service";

// ─── Demo mock result so the UI works without Supabase ──────────────────────
const DEMO_RESULT: AdmissionResult = {
  id: "demo-result-001",
  applicant_id: "demo-applicant-0001",
  status: "Passed",
  noa: {
    applicant_name: "Juan Dela Cruz",
    program: "Bachelor of Science in Computer Science",
    school_level: "College",
    applicant_type: "Freshman",
    date_issued: new Date().toISOString(),
    noa_url: null,
  },
  test_permit: {
    exam_date: "2025-08-15",
    exam_time: "8:00 AM",
    exam_venue: "Main Campus, Building A — Room 201",
    permit_number: "EP-2025-00481",
    permit_url: null,
  },
};

function StatusCard({ status }: { status: AdmissionResult["status"] }) {
  const map = {
    "Under Review": { emoji: "⏳", bg: "bg-yellow-50", border: "border-yellow-200", badge: "bg-yellow-100 text-yellow-700", msg: "Your application is currently under review. You will be notified once a decision is made." },
    "Passed":       { emoji: "🎉", bg: "bg-green-50",  border: "border-green-200",  badge: "bg-green-100 text-green-700",  msg: "Congratulations! Your application has been accepted. See your documents below." },
    "Not Accepted": { emoji: "❌", bg: "bg-red-50",    border: "border-red-200",    badge: "bg-red-100 text-red-700",      msg: "We regret to inform you that your application was not accepted. Please contact the admissions office." },
  };
  const c = map[status];
  return (
    <div className={`rounded-xl border-2 p-4 ${c.bg} ${c.border}`}>
      <div className="flex items-center gap-3 mb-2">
        <div className="text-3xl">{c.emoji}</div>
        <div>
          <p className="text-xs text-gray-500 font-medium">Application Status</p>
          <span className={`inline-block text-sm font-bold px-2.5 py-1 rounded-full mt-0.5 ${c.badge}`}>{status}</span>
        </div>
      </div>
      <p className="text-xs text-gray-600 leading-relaxed">{c.msg}</p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="py-2.5 border-b border-gray-100 last:border-0">
      <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">{label}</p>
      <p className="text-sm font-medium text-gray-800 mt-0.5">{value}</p>
    </div>
  );
}

function ActionButton({ label, icon, variant, onClick }: { label: string; icon: React.ReactNode; variant: "primary" | "outline"; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 h-11 flex items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all active:scale-95 ${
        variant === "primary"
          ? "bg-[#F59E0B] text-white shadow-md shadow-amber-100"
          : "bg-white border-2 border-[#F59E0B] text-[#F59E0B]"
      }`}
    >
      {icon}{label}
    </button>
  );
}

const DownloadIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);
const EyeIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

interface Props {
  applicantId: string;
  schoolLevel: SchoolLevel;
  applicantType: ApplicantType;
}

export function AdmissionResultPortal({ applicantId, schoolLevel, applicantType }: Props) {
  const [result, setResult] = useState<AdmissionResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await getApplicantAdmissionResult(applicantId);
      // Fall back to demo result if Supabase not configured
      setResult(res.error ? DEMO_RESULT : res.data);
      if (!res.error) await logEvent("result_checked", schoolLevel, applicantType, { applicant_id: applicantId });
      setLoading(false);
    };
    load();
  }, [applicantId, schoolLevel, applicantType]);

  const handleNOAView = async () => {
    if (result?.noa?.noa_url) window.open(result.noa.noa_url, "_blank");
    await logEvent("noa_viewed", schoolLevel, applicantType, { applicant_id: applicantId });
  };
  const handleNOADownload = async () => {
    await logEvent("noa_downloaded", schoolLevel, applicantType, { applicant_id: applicantId });
    if (result?.noa?.noa_url) { const a = document.createElement("a"); a.href = result.noa.noa_url; a.download = "NOA.pdf"; a.click(); }
  };
  const handlePermitView = async () => {
    if (result?.test_permit?.permit_url) window.open(result.test_permit.permit_url, "_blank");
    await logEvent("test_permit_viewed", schoolLevel, applicantType, { applicant_id: applicantId });
  };
  const handlePermitDownload = async () => {
    await logEvent("test_permit_downloaded", schoolLevel, applicantType, { applicant_id: applicantId });
    if (result?.test_permit?.permit_url) { const a = document.createElement("a"); a.href = result.test_permit.permit_url; a.download = "Permit.pdf"; a.click(); }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="w-10 h-10 border-4 border-[#F59E0B] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-400">Loading your result…</p>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="space-y-4">
      <StatusCard status={result.status} />

      {result.status === "Passed" && result.noa && (
        <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
          <div className="bg-[#1a1a1a] px-4 py-3 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#F59E0B] flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="text-white font-bold text-sm">Notice of Admission</span>
          </div>
          <div className="px-4 py-1">
            <InfoRow label="Applicant Name" value={result.noa.applicant_name} />
            <InfoRow label="Program" value={result.noa.program} />
            <InfoRow label="School Level" value={result.noa.school_level} />
            <InfoRow label="Applicant Type" value={result.noa.applicant_type} />
            <InfoRow label="Date Issued" value={new Date(result.noa.date_issued).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })} />
          </div>
          <div className="px-4 pb-4 flex gap-2">
            <ActionButton label="View NOA" icon={<EyeIcon />} variant="outline" onClick={handleNOAView} />
            <ActionButton label="Download" icon={<DownloadIcon />} variant="primary" onClick={handleNOADownload} />
          </div>
        </div>
      )}

      {result.status === "Passed" && result.test_permit && (
        <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
          <div className="bg-[#1a1a1a] px-4 py-3 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gray-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <span className="text-white font-bold text-sm">Exam Test Permit</span>
          </div>
          <div className="px-4 py-1">
            <InfoRow label="Exam Date" value={new Date(result.test_permit.exam_date).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })} />
            <InfoRow label="Time" value={result.test_permit.exam_time} />
            <InfoRow label="Venue" value={result.test_permit.exam_venue} />
            <InfoRow label="Permit Number" value={result.test_permit.permit_number} />
          </div>
          <div className="px-4 pb-4 flex gap-2">
            <ActionButton label="View Permit" icon={<EyeIcon />} variant="outline" onClick={handlePermitView} />
            <ActionButton label="Download" icon={<DownloadIcon />} variant="primary" onClick={handlePermitDownload} />
          </div>
        </div>
      )}
    </div>
  );
}
