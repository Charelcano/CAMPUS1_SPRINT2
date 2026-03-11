import { useState } from "react";
import type { AppSession, SchoolLevel, ApplicantType } from "../types/admissions.types";
import { MobileHeader } from "../components/MobileHeader";
import { SchoolLevelSelection } from "../components/SchoolLevelSelection";
import { ApplicantTypeSelection } from "../components/ApplicantTypeSelection";
import { CreateAccount } from "../components/CreateAccount";
import { PersonalProfile } from "../components/PersonalProfile";
import { DocumentCenter } from "../components/DocumentCenter";
import { AdmissionResultPortal } from "../components/AdmissionResultPortal";
import { getRequirementsByLevelAndType, logEvent } from "../services/admissions.service";

// ─── Step config ──────────────────────────────────────────────────────────────
const STEP_TITLES: Record<AppSession["step"], string> = {
  "select":           "Start Your Application",
  "create-account":   "Create Applicant Account",
  "personal-profile": "Fill Out Personal Profile",
  "documents":        "Document Requirements",
  "result":           "Admission Result",
};
const STEP_SUBTITLES: Record<AppSession["step"], string | null> = {
  "select":           "Select your school level and applicant type",
  "create-account":   "Step 1 of 2",
  "personal-profile": "Step 2 of 2",
  "documents":        null,
  "result":           null,
};

// ─── Progress dots (shown on select screen only) ──────────────────────────────
function SelectionDots({ level, type }: { level: SchoolLevel | null; type: ApplicantType | null }) {
  return (
    <div className="flex items-center gap-3 py-3 px-4 bg-white border-b border-gray-100">
      <div className={`flex items-center gap-1.5 text-xs font-semibold ${level ? "text-[#F59E0B]" : "text-gray-300"}`}>
        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${level ? "bg-[#F59E0B] text-white" : "bg-gray-200 text-gray-400"}`}>1</div>
        School Level
      </div>
      <div className={`h-px flex-1 ${level ? "bg-[#F59E0B]" : "bg-gray-200"}`} />
      <div className={`flex items-center gap-1.5 text-xs font-semibold ${type ? "text-[#F59E0B]" : "text-gray-300"}`}>
        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${type ? "bg-[#F59E0B] text-white" : "bg-gray-200 text-gray-400"}`}>2</div>
        Applicant Type
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export function AdmissionsPage() {
  const [session, setSession] = useState<AppSession>({
    step: "select",
    schoolLevel: null,
    applicantType: null,
    applicantId: null,
    firstName: "",
    lastName: "",
    email: "",
  });

  const updateSession = (patch: Partial<AppSession>) =>
    setSession((prev) => ({ ...prev, ...patch }));

  const handleLevelSelect = async (level: SchoolLevel) => {
    updateSession({ schoolLevel: level, applicantType: null });
    await logEvent("school_level_selected", level, "Freshman", { school_level: level });
  };

  const handleTypeSelect = async (type: ApplicantType) => {
    if (!session.schoolLevel) return;
    updateSession({ applicantType: type });
    await logEvent("applicant_type_selected", session.schoolLevel, type, {});
  };

  const canContinueFromSelect = !!session.schoolLevel && !!session.applicantType;

  const handleBack = () => {
    const flow: AppSession["step"][] = ["select", "create-account", "personal-profile", "documents", "result"];
    const idx = flow.indexOf(session.step);
    if (idx > 0) updateSession({ step: flow[idx - 1] });
  };

  const requirements =
    session.schoolLevel && session.applicantType
      ? getRequirementsByLevelAndType(session.schoolLevel, session.applicantType)
      : [];

  const showBack = session.step !== "select";

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col max-w-[430px] mx-auto">
      {/* Header */}
      <MobileHeader session={session} onBack={showBack ? handleBack : undefined} />

      {/* Page Title */}
      <div className="bg-white px-4 pt-4 pb-3 border-b border-gray-100">
        <h1 className="text-[15px] font-bold text-[#1a1a1a]">{STEP_TITLES[session.step]}</h1>
        {STEP_SUBTITLES[session.step] && (
          <p className="text-xs text-gray-400 mt-0.5">{STEP_SUBTITLES[session.step]}</p>
        )}
      </div>

      {/* Selection progress dots (only on select screen) */}
      {session.step === "select" && (
        <SelectionDots level={session.schoolLevel} type={session.applicantType} />
      )}

      {/* ── SELECT SCREEN ──────────────────────────────────────────────── */}
      {session.step === "select" && (
        <>
          <div className="flex-1 overflow-y-auto px-4 pt-4 pb-28 space-y-5">
            <SchoolLevelSelection selected={session.schoolLevel} onSelect={handleLevelSelect} />
            {session.schoolLevel && (
              <ApplicantTypeSelection
                schoolLevel={session.schoolLevel}
                selected={session.applicantType}
                onSelect={handleTypeSelect}
              />
            )}
          </div>
          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-gray-100 px-4 py-4 z-20">
            <button
              onClick={() => canContinueFromSelect && updateSession({ step: "create-account" })}
              disabled={!canContinueFromSelect}
              className={`w-full h-12 rounded-xl font-bold text-sm tracking-wide transition-all ${
                canContinueFromSelect
                  ? "bg-[#F59E0B] text-white shadow-lg shadow-amber-100 active:bg-[#D97706]"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              }`}
            >
              Continue →
            </button>
          </div>
        </>
      )}

      {/* ── CREATE ACCOUNT ──────────────────────────────────────────────── */}
      {session.step === "create-account" && session.schoolLevel && session.applicantType && (
        <CreateAccount
          schoolLevel={session.schoolLevel}
          applicantType={session.applicantType}
          onSuccess={(applicantId, email) =>
            updateSession({ step: "personal-profile", applicantId, email })
          }
        />
      )}

      {/* ── PERSONAL PROFILE ────────────────────────────────────────────── */}
      {session.step === "personal-profile" && session.schoolLevel && session.applicantType && session.applicantId && (
        <PersonalProfile
          schoolLevel={session.schoolLevel}
          applicantType={session.applicantType}
          applicantId={session.applicantId}
          onSuccess={(firstName, lastName) =>
            updateSession({ step: "documents", firstName, lastName })
          }
          onBack={handleBack}
        />
      )}

      {/* ── DOCUMENT CENTER ─────────────────────────────────────────────── */}
      {session.step === "documents" && session.schoolLevel && session.applicantType && session.applicantId && (
        <>
          <div className="flex-1 overflow-y-auto px-4 pt-4 pb-28">
            <DocumentCenter
              requirements={requirements}
              schoolLevel={session.schoolLevel}
              applicantType={session.applicantType}
              applicantId={session.applicantId}
            />
          </div>
          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-gray-100 px-4 py-4 z-20">
            <button
              onClick={() => updateSession({ step: "result" })}
              className="w-full h-12 rounded-xl bg-[#1a1a1a] text-white font-bold text-sm tracking-wide active:bg-gray-800 transition-all shadow-lg"
            >
              Check My Admission Result →
            </button>
          </div>
        </>
      )}

      {/* ── RESULT ──────────────────────────────────────────────────────── */}
      {session.step === "result" && session.schoolLevel && session.applicantType && session.applicantId && (
        <div className="flex-1 overflow-y-auto px-4 pt-4 pb-8">
          <AdmissionResultPortal
            applicantId={session.applicantId}
            schoolLevel={session.schoolLevel}
            applicantType={session.applicantType}
          />
        </div>
      )}
    </div>
  );
}
