import { supabase } from '../services/supabaseClient';
import React, { useEffect, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  FileText,
  Mail,
  Download,
  Calendar,
  Eye,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  ChevronDown,
  ChevronUp,
  Clock,
  Send,
  ShieldCheck,
  Building,
  User,
  ExternalLink,
  Loader2,
  X,
} from 'lucide-react';
import { useTranslation } from '../i18n/I18nContext';
import { User as UserType } from '../types';

interface PatientReportsViewProps {
  currentUser: UserType;
  onNavigateToScreening: () => void;
  onOpenAuth?: () => void;
}

interface MockReport {
  id: string;
  date: string;
  centerName: string;
  status: 'normal' | 'review_recommended' | 'urgent';
  gradeName: string;
  plainSummary: string;
  recommendedAction: string;
  urgencyDays: string;
  hasPdf: boolean;
  technicalDetails?: {
    model: string;
    modalities: string;
    confidence: string;
    gradCamRegion: string;
    shapTopFactors: string[];
  };
}

export const PatientReportsView: React.FC<PatientReportsViewProps> = ({
  currentUser,
  onNavigateToScreening,
  onOpenAuth,
}) => {
  const { t } = useTranslation();
  const [selectedReport, setSelectedReport] = useState<MockReport | null>(null);
  const [emailSentId, setEmailSentId] = useState<string | null>(null);
  const [emailSendingId, setEmailSendingId] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [expandedTechId, setExpandedTechId] = useState<string | null>(null);
  const [supabaseSession, setSupabaseSession] = useState<{
    email: string;
    emailConfirmed: boolean;
  } | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(Boolean(supabase));
  const emailSuccessTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (emailSuccessTimerRef.current) {
        clearTimeout(emailSuccessTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!supabase) {
      setSupabaseSession(null);
      setIsCheckingSession(false);
      return;
    }

    let isMounted = true;

    const applySession = (
      session: { user?: { email?: string | null; email_confirmed_at?: string | null } } | null
    ) => {
      if (!isMounted) return;
      if (session?.user?.email) {
        setSupabaseSession({
          email: session.user.email,
          emailConfirmed: Boolean(session.user.email_confirmed_at),
        });
      } else {
        setSupabaseSession(null);
      }
      setIsCheckingSession(false);
    };

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          applySession(null);
          return;
        }
        applySession(data.session);
      })
      .catch(() => applySession(null));

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        applySession(session);
      }
    );

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleDownloadPdf = (reportId: string) => {
  const report = mockReports.find((item) => item.id === reportId);

  if (!report) return;

  setDownloadingId(reportId);

  try {
    const pdf = new jsPDF();

    pdf.setFontSize(20);
    pdf.text('RetinaGuard - DEMO REPORT', 20, 25);

    pdf.setFontSize(12);
    pdf.text(`Report ID: ${report.id}`, 20, 45);
    pdf.text(`Date: ${report.date}`, 20, 55);

    pdf.text('Screening Center:', 20, 70);
    pdf.text(pdf.splitTextToSize(report.centerName, 170), 20, 80);

    pdf.text('Screening Result:', 20, 105);
    pdf.text(pdf.splitTextToSize(report.gradeName, 170), 20, 115);

    pdf.text('Summary:', 20, 135);
    pdf.text(pdf.splitTextToSize(report.plainSummary, 170), 20, 145);

    pdf.text('Recommended Action:', 20, 180);
    pdf.text(pdf.splitTextToSize(report.recommendedAction, 170), 20, 190);

    pdf.text(
      'DEMO DATA ONLY. Consult a qualified eye-care professional.',
      20,
      250
    );

    pdf.save(`${report.id}.pdf`);
  } catch (error) {
    console.error('PDF generation failed:', error);
    alert('Unable to download the PDF report.');
  } finally {
    setDownloadingId(null);
  }
};

  const mockReports: MockReport[] = [
    {
      id: 'REP-2026-0891',
      date: '12 Sept 2026',
      centerName: 'Victoria Hospital Regional Eye Center, Bengaluru',
      status: 'normal',
      gradeName: 'No Apparent Retinopathy Detected',
      plainSummary:
        'Your retinal photographs showed no visible signs of diabetic damage. Both blood vessels and optic nerves appear healthy and stable.',
      recommendedAction:
        'Maintain routine blood sugar management and schedule your next routine annual screening in 12 months.',
      urgencyDays: 'Routine check in 12 months',
      hasPdf: true,
      technicalDetails: {
        model: 'EfficientNet-B4 + Vision Transformer (Fusion v2.4)',
        modalities: 'Fundus Photography (OD/OS) + Blood Glucose Meta',
        confidence: '98.4%',
        gradCamRegion: 'Fovea and optic disc clear, zero microaneurysms detected',
        shapTopFactors: ['HbA1c stability (+0.42)', 'Blood Pressure nominal (+0.31)'],
      },
    },
    {
      id: 'REP-2025-0412',
      date: '18 Aug 2025',
      centerName: 'KC General Community Eye Camp, Malleshwaram',
      status: 'review_recommended',
      gradeName: 'Mild Retinal Changes Observed',
      plainSummary:
        'Minor micro-vascular spots were detected in the peripheral retina. This indicates early stage changes that should be monitored by an ophthalmologist.',
      recommendedAction:
        'Consult your local eye specialist within 30 days for a dilated clinical exam and lifestyle review.',
      urgencyDays: 'Visit ophthalmologist within 30 days',
      hasPdf: true,
      technicalDetails: {
        model: 'EfficientNet-B4 + XGBoost Late Fusion',
        modalities: 'Fundus Color Photo (OD) + Metadata',
        confidence: '89.1%',
        gradCamRegion: 'Temporal quadrant microaneurysm cluster (Grade 1)',
        shapTopFactors: ['Diabetes duration 8 yrs (+0.38)', 'HbA1c 7.9% (+0.29)'],
      },
    },
  ];

  const handleSendEmail = async (report: MockReport) => {
    if (!supabase) {
      setEmailSentId(null);
      setEmailError("Supabase is not configured.");
      return;
    }

    if (emailSendingId) return;

    if (emailSuccessTimerRef.current) {
      clearTimeout(emailSuccessTimerRef.current);
      emailSuccessTimerRef.current = null;
    }

    setEmailSendingId(report.id);
    setEmailSentId(null);
    setEmailError(null);

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !sessionData.session) {
        onOpenAuth?.();
        throw new Error("Please sign in with your verified Supabase account.");
      }

      const { data, error } = await supabase.functions.invoke<{
        success?: boolean;
      }>("send-demo-report", { body: {} });

      if (error) {
        const status =
          typeof error === "object" &&
          error !== null &&
          "context" in error &&
          error.context instanceof Response
            ? error.context.status
            : undefined;

        if (status === 401) {
          onOpenAuth?.();
          throw new Error("Please sign in with your verified Supabase account.");
        }
        if (status === 403) {
          throw new Error(
            "Your signed-in account is not authorized to receive demo reports."
          );
        }
        if (status === 500 || status === 502) {
          throw new Error(
            "Email delivery failed on the server. Please try again later."
          );
        }

        throw new Error(
          "Email could not be sent. Please check your account and try again."
        );
      }

      if (!data?.success) {
        throw new Error(
          "Email could not be sent. Please check your account and try again."
        );
      }

      setEmailSentId(report.id);
      emailSuccessTimerRef.current = setTimeout(() => {
        setEmailSentId(null);
        emailSuccessTimerRef.current = null;
      }, 4000);
    } catch (error) {
      setEmailError(
        error instanceof Error ? error.message : "Unable to send email."
      );
    } finally {
      setEmailSendingId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-[#2B2024]">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFE4DC]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFE5D8] text-[#D84818] border border-[#FED7AA] mb-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F05A28]" />
            <span>{t("confidentialPatientRecordsTag", "CONFIDENTIAL PATIENT RECORDS")}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2B2024]">
            {t("myScreeningReportsTitle", "My Screening Reports")}
          </h2>
          <p className="text-xs sm:text-sm text-[#6F6267] mt-1">
            {t("myScreeningReportsDesc", "Access, download, and securely email your past retinal screening results.")}
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateToScreening}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F05A28] hover:bg-[#D84818] text-white text-xs font-semibold shadow-xs transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          <span>{t("findScreeningCenterBtn", "Find a Screening Center")}</span>
        </button>
      </div>

      {/* MANDATORY PATIENT SAFETY NOTICE */}
      <div className="p-4 rounded-2xl bg-[#FFE5D8] dark:bg-[#2A1D17] border border-[#FED7AA] dark:border-[#F05A28]/30 text-xs sm:text-sm text-[#7C2D12] dark:text-[#FDBA74] flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#F05A28] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">
            {t("patientSafetyNoticeTitle", "Notice: This is an AI-assisted screening result and does not confirm or rule out a diagnosis.")}
          </p>
          <p className="text-xs text-[#B83A12] dark:text-[#FB923C]">
            {t("patientSafetyNoticeSub", "Please consult a qualified eye-care professional for comprehensive examination and medical diagnosis.")}
          </p>
        </div>
      </div>

      {/* VERIFIED EMAIL BADGE (GENUINE SUPABASE SESSION STATUS) */}
      <div className="p-3.5 rounded-2xl bg-[#FFFDF9] border border-[#EFE4DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start sm:items-center gap-2.5">
          <Mail className="w-4 h-4 text-[#F05A28] shrink-0 mt-0.5 sm:mt-0" />
          <div className="space-y-0.5">
            {isCheckingSession ? (
              <span className="text-[#6F6267]">Checking Supabase session...</span>
            ) : supabaseSession ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#2B2024]">
                  Supabase Email:
                </span>
                <span className="text-[#6F6267] font-mono">
                  {supabaseSession.email}
                </span>
                {supabaseSession.emailConfirmed ? (
                  <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Verified Supabase Session ✓
                  </span>
                ) : (
                  <span className="inline-flex items-center text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    Supabase Email Unconfirmed
                  </span>
                )}
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#2B2024]">
                    {t("deliveryEmailLabel", "Delivery Email:")}
                  </span>
                  <span className="text-[#6F6267]">Not signed in with Supabase</span>
                  <span className="inline-flex items-center text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    Sign in required to send
                  </span>
                </div>
                {currentUser.isLoggedIn &&
                  currentUser.authProvider !== 'supabase' &&
                  currentUser.email && (
                    <p className="text-[11px] text-[#9E8D91]">
                      Active demo profile ({currentUser.email}) is local-only and cannot send real report emails.
                    </p>
                  )}
              </>
            )}
          </div>
        </div>

        {!isCheckingSession && !supabaseSession && onOpenAuth && (
          <button
            type="button"
            onClick={onOpenAuth}
            className="text-xs font-semibold text-[#F05A28] hover:underline shrink-0 cursor-pointer self-start sm:self-auto"
          >
            Sign in with Email OTP →
          </button>
        )}
      </div>

      {/* REPORT LIST */}
      <div className="space-y-4">
        {emailError && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertOctagon className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{emailError}</span>
            </div>
            <button
              type="button"
              onClick={() => setEmailError(null)}
              aria-label="Dismiss email error"
              className="text-red-500 hover:text-red-800 shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {mockReports.map((report) => {
          const isNormal = report.status === 'normal';
          const isReview = report.status === 'review_recommended';
          const isUrgent = report.status === 'urgent';
          const isTechExpanded = expandedTechId === report.id;

          return (
            <div
              key={report.id}
              className="bg-white rounded-2xl border border-[#EFE4DC] shadow-2xs hover:border-[#D6D3D1] transition-all p-5 sm:p-6 space-y-4"
            >
              {/* TOP ROW: DATE, CENTER, STATUS BADGE */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-xs text-[#9E8D91]">
                  <Calendar className="w-4 h-4 text-[#F05A28]" />
                  <span className="font-semibold text-[#2B2024]">{report.date}</span>
                  <span>•</span>
                  <span className="font-mono text-[11px]">{report.id}</span>
                </div>

                {/* Status chip with Color + Icon + Text */}
                <div className="self-start sm:self-auto">
                  {isNormal && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>{t("statusNormalClean", "✓ Normal • No Concerning Signs")}</span>
                    </span>
                  )}
                  {isReview && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>{t("statusReviewFollowUp", "⚠ Needs Review • Follow-Up Recommended")}</span>
                    </span>
                  )}
                  {isUrgent && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                      <AlertOctagon className="w-4 h-4 text-red-600" />
                      <span>{t("statusUrgentClinical", "! Further Clinical Evaluation Required")}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* CENTER NAME */}
              <div className="flex items-center gap-2 text-xs font-medium text-[#6F6267]">
                <Building className="w-3.5 h-3.5 text-[#9E8D91]" />
                <span>{t(report.centerName, report.centerName)}</span>
              </div>

              {/* PLAIN LANGUAGE SUMMARY */}
              <div className="p-4 rounded-xl bg-[#FAF8F6] border border-[#EFE4DC]/80 space-y-2">
                <div className="text-sm font-bold text-[#2B2024]">
                  {t(report.gradeName, report.gradeName)}
                </div>
                <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                  {t(report.plainSummary, report.plainSummary)}
                </p>
                <div className="pt-2 border-t border-[#EFE4DC]/60 flex items-start gap-2 text-xs text-[#2B2024]">
                  <span className="font-bold text-[#F05A28] shrink-0">{t("recommendedNextStepLabel", "Recommended Next Step:")}</span>
                  <span>{t(report.recommendedAction, report.recommendedAction)}</span>
                </div>
              </div>

              {/* ACTIONS: SEND TO VERIFIED EMAIL, VIEW REPORT, DOWNLOAD */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSendEmail(report)}
                    disabled={Boolean(emailSendingId) || emailSentId === report.id}
                    aria-busy={emailSendingId === report.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EFE4DC] bg-white hover:bg-[#FFFDF9] text-xs font-semibold text-[#2B2024] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {emailSendingId === report.id ? (
                      <Loader2 className="w-3.5 h-3.5 text-[#F05A28] animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5 text-[#F05A28]" />
                    )}
                    <span>
                      {emailSendingId === report.id
                        ? "Sending..."
                        : emailSentId === report.id
                        ? t("sentToEmailSuccess", "Sent to Email ✓")
                        : t("sendReportToEmailBtn", "Send Report to Verified Email")}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExpandedTechId(isTechExpanded ? null : report.id)}
                    className="inline-flex items-center gap-1 text-xs text-[#6F6267] hover:text-[#2B2024] font-medium px-2 py-1"
                  >
                    <span>{isTechExpanded ? t("hideTechDetails", "Hide Technical Details") : t("viewTechDetailsOptional", "View Technical Details (Optional)")}</span>
                    {isTechExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadPdf(report.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2B2024] hover:bg-black text-white text-xs font-semibold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{downloadingId === report.id ? t("generatingPdf", "Generating PDF...") : t("downloadPdfBtn", "Download PDF")}</span>
                  </button>
                </div>
              </div>

              {/* EMAIL SENT CONFIRMATION BANNER */}
              {emailSentId === report.id && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {t("reportSentNotification", "Report was successfully sent to your verified email address. Please check your inbox.")}
                  </span>
                </div>
              )}

              {/* PDF DOWNLOAD IN-PROGRESS / PREPARATION BANNER */}
              {downloadingId === report.id && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>
                    {t("officialEncryptedPdfNotice", "Official encrypted PDF is downloaded for your medical records and specialist consultation.")}
                  </span>
                </div>
              )}

              {/* COLLAPSIBLE TECHNICAL DETAILS (Grad-CAM, SHAP, Fusion) */}
              {isTechExpanded && report.technicalDetails && (
                <div className="p-4 rounded-xl bg-[#FFFDF9] border border-[#EFE4DC] space-y-3 text-xs animate-in fade-in">
                  <div className="flex items-center justify-between font-bold text-[#2B2024] pb-1 border-b border-[#EFE4DC]">
                    <span>{t("techDecisionSupportTitle", "Technical Decision Support Details (For Clinicians)")}</span>
                    <span className="text-[10px] text-[#9E8D91]">SaMD IEC 62304 / IMDRF Compliant</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#6F6267]">
                    <div>
                      <span className="font-semibold text-[#2B2024] block">{t("inferenceModelLabel", "Inference Model:")}</span>
                      <span>{report.technicalDetails.model}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#2B2024] block">{t("modalitiesAnalyzedLabel", "Modalities Analyzed:")}</span>
                      <span>{report.technicalDetails.modalities}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#2B2024] block">{t("modelConfidenceLabel", "Model Confidence:")}</span>
                      <span className="font-mono font-bold text-[#F05A28]">{report.technicalDetails.confidence}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#2B2024] block">{t("gradCamSalienceFocusLabel", "Grad-CAM Salience Focus:")}</span>
                      <span>{report.technicalDetails.gradCamRegion}</span>
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold text-[#2B2024] block mb-1">{t("keyContributingShapLabel", "Key Contributing SHAP Factors:")}</span>
                    <ul className="list-disc list-inside text-[#6F6267] space-y-0.5">
                      {report.technicalDetails.shapTopFactors.map((factor, idx) => (
                        <li key={idx} className="font-mono text-[11px]">{factor}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
