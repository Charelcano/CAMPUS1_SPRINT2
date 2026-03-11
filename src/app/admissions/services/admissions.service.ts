import { supabase, STORAGE_BUCKET } from "../../../lib/supabase";
import { getRequirements } from "./requirements.config";
import type {
  SchoolLevel, ApplicantType, AdmissionActivityLogDTO, AdmissionEventType,
  ApplicantDocument, DocumentUploadDTO, AdmissionResult, RequirementItem,
  SupabaseResponse, CreateAccountDTO, ApplicantProfileDTO,
} from "../types/admissions.types";

// ─── Activity Logging ─────────────────────────────────────────────────────────
export async function logAdmissionEvent(dto: AdmissionActivityLogDTO): Promise<SupabaseResponse<{ id: string }>> {
  const { data, error } = await supabase
    .from("Admissions_Activity_Logs")
    .insert({ event_type: dto.event_type, applicant_type: dto.applicant_type, school_level: dto.school_level, metadata: dto.metadata })
    .select("id").single();
  if (error) return { data: null, error: { message: error.message, code: error.code } };
  return { data: data as { id: string }, error: null };
}

export async function logEvent(
  eventType: AdmissionEventType, schoolLevel: SchoolLevel, applicantType: ApplicantType,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  try { await logAdmissionEvent({ event_type: eventType, school_level: schoolLevel, applicant_type: applicantType, metadata }); }
  catch (err) { console.error("[admissions] log failed:", err); }
}

// ─── Account Creation ─────────────────────────────────────────────────────────
export async function createApplicantAccount(dto: CreateAccountDTO): Promise<SupabaseResponse<{ id: string }>> {
  const { data, error } = await supabase.auth.signUp({ email: dto.email, password: dto.password });
  if (error) return { data: null, error: { message: error.message } };
  const userId = data.user?.id ?? crypto.randomUUID();
  const { error: profileError } = await supabase.from("applicant_profiles").insert({
    id: userId, email: dto.email, school_level: dto.school_level, applicant_type: dto.applicant_type,
    full_name: "", first_name: "", last_name: "", status: "Under Review",
  });
  if (profileError) return { data: null, error: { message: profileError.message } };
  return { data: { id: userId }, error: null };
}

// ─── Profile Save ─────────────────────────────────────────────────────────────
export async function saveApplicantProfile(dto: ApplicantProfileDTO): Promise<SupabaseResponse<{ id: string }>> {
  const fullName = `${dto.first_name} ${dto.last_name}`.trim();
  const { error } = await supabase.from("applicant_profiles").update({
    first_name: dto.first_name, last_name: dto.last_name, middle_name: dto.middle_name,
    full_name: fullName, birthdate: dto.birthdate, mobile_number: dto.mobile_number,
    address: dto.address, school_level: dto.school_level, applicant_type: dto.applicant_type,
  }).eq("id", dto.applicant_id);
  if (error) return { data: null, error: { message: error.message } };
  return { data: { id: dto.applicant_id }, error: null };
}

// ─── Requirements ─────────────────────────────────────────────────────────────
export function getRequirementsByLevelAndType(schoolLevel: SchoolLevel, applicantType: ApplicantType): RequirementItem[] {
  return getRequirements(schoolLevel, applicantType);
}

// ─── Document Upload ──────────────────────────────────────────────────────────
export async function uploadApplicantDocument(dto: DocumentUploadDTO): Promise<SupabaseResponse<ApplicantDocument>> {
  const timestamp = Date.now();
  const sanitized = dto.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${dto.applicant_id}/${timestamp}_${sanitized}`;
  const { error: storageError } = await supabase.storage.from(STORAGE_BUCKET).upload(filePath, dto.file, { upsert: true });
  if (storageError) return { data: null, error: { message: storageError.message } };
  const { data: urlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
  const { data, error: dbError } = await supabase.from("applicant_documents").insert({
    applicant_id: dto.applicant_id, document_name: dto.document_name,
    file_name: dto.file.name, file_url: urlData.publicUrl,
    status: "submitted", school_level: dto.school_level, applicant_type: dto.applicant_type,
  }).select().single();
  if (dbError) return { data: null, error: { message: dbError.message } };
  return { data: data as ApplicantDocument, error: null };
}

// ─── Admission Result ─────────────────────────────────────────────────────────
export async function getApplicantAdmissionResult(applicantId: string): Promise<SupabaseResponse<AdmissionResult>> {
  const { data, error } = await supabase.from("admissions_results")
    .select(`id, applicant_id, status, noa_url, exam_permit_url, exam_date, exam_time, exam_venue, permit_number, date_issued, applicant_profiles ( full_name, program, school_level, applicant_type )`)
    .eq("applicant_id", applicantId).single();
  if (error) return { data: null, error: { message: error.message } };
  const raw = data as Record<string, unknown>;
  const profile = raw["applicant_profiles"] as Record<string, unknown> | null;
  const result: AdmissionResult = {
    id: raw["id"] as string, applicant_id: raw["applicant_id"] as string,
    status: raw["status"] as AdmissionResult["status"],
    noa: profile ? { applicant_name: profile["full_name"] as string, program: profile["program"] as string,
      school_level: profile["school_level"] as SchoolLevel, applicant_type: profile["applicant_type"] as ApplicantType,
      date_issued: raw["date_issued"] as string, noa_url: raw["noa_url"] as string | null } : null,
    test_permit: raw["exam_date"] ? { exam_date: raw["exam_date"] as string, exam_time: raw["exam_time"] as string,
      exam_venue: raw["exam_venue"] as string, permit_number: raw["permit_number"] as string,
      permit_url: raw["exam_permit_url"] as string | null } : null,
  };
  return { data: result, error: null };
}
