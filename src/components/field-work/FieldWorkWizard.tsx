"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import type { Site } from "@/lib/types/core";
import type { PlannedJob, WorkPlan } from "@/lib/types/plan";
import type { ServiceModule } from "@/modules/types";
import { EMPTY_FIELD_DATA } from "@/lib/field-work/types";
import type { JobFieldData } from "@/lib/field-work/types";
import { validateWizardStep } from "@/lib/field-work/validate-step";
import {
  completeFieldJob,
  startFieldWork,
} from "@/lib/field-work/complete-job";
import { saveJobFieldData } from "@/lib/planning/update-job";
import { downloadFieldReportPdf } from "@/lib/pdf/field-report-pdf";
import type { AppSettings } from "@/lib/data/types";
import type { Certificate } from "@/lib/types/certificate";
import { FieldWorkStepper } from "@/components/field-work/FieldWorkStepper";
import { WizardStepContent } from "@/components/field-work/WizardStepContent";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

interface FieldWorkWizardProps {
  plan: WorkPlan;
  job: PlannedJob;
  module: ServiceModule;
  site: Site;
  settings: AppSettings;
  certificates: Certificate[];
  certificateSequence: number;
  onUpdatePlan: (plan: WorkPlan) => void;
  onComplete: (result: ReturnType<typeof completeFieldJob>) => void;
}

export function FieldWorkWizard({
  plan,
  job,
  module,
  site,
  settings,
  certificates,
  certificateSequence,
  onUpdatePlan,
  onComplete,
}: FieldWorkWizardProps) {
  const router = useRouter();
  const steps = module.wizardSteps;
  const isCompleted = job.status === "completed";
  const savedStep = job.wizardStep ?? 0;
  const [stepIndex, setStepIndex] = useState(
    isCompleted ? steps.length - 1 : Math.min(savedStep, steps.length - 1)
  );
  const [data, setData] = useState<JobFieldData>(job.fieldData ?? EMPTY_FIELD_DATA);
  const [error, setError] = useState<string | null>(null);

  const jobCertificates = certificates.filter((c) => c.jobId === job.id);

  useEffect(() => {
    if (job.status === "planned" || job.status === "scheduled") {
      onUpdatePlan(startFieldWork(plan, job.id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function persistProgress(nextIndex: number, fieldData: JobFieldData) {
    onUpdatePlan(saveJobFieldData(plan, job.id, fieldData, nextIndex));
  }

  function goNext() {
    const step = steps[stepIndex];
    const validationError = validateWizardStep(step.id, data);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);

    if (stepIndex < steps.length - 1) {
      const nextIndex = stepIndex + 1;
      setStepIndex(nextIndex);
      persistProgress(nextIndex, data);
      return;
    }

    finishJob();
  }

  function goBack() {
    setError(null);
    if (stepIndex > 0) {
      const nextIndex = stepIndex - 1;
      setStepIndex(nextIndex);
      persistProgress(nextIndex, data);
    }
  }

  function finishJob() {
    const signOffError = validateWizardStep("sign-off", data);
    if (signOffError) {
      setError(signOffError);
      return;
    }

    try {
      const result = completeFieldJob({
        plan,
        jobId: job.id,
        moduleId: job.quoteSectionModuleId,
        fieldData: data,
        site,
        settings,
        existingCertificates: certificates,
        certificateSequence,
      });
      onComplete(result);
      setStepIndex(steps.length - 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete job");
    }
  }

  function handleDownloadReport() {
    downloadFieldReportPdf({
      plan,
      job: { ...job, fieldData: data, status: "completed" },
      module,
      site,
      settings,
      certificates: jobCertificates.length ? jobCertificates : certificates.filter((c) => c.jobId === job.id),
    });
  }

  if (isCompleted) {
    return (
      <div className="space-y-6">
        <Card padding="sm" className="border-success/30 bg-success/5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-foreground">Job completed</h2>
            <Badge status="completed" />
          </div>
          <p className="mt-2 text-sm text-muted">
            Field work is complete. Certificates have been generated — download the final report
            below.
          </p>
          {jobCertificates.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm text-muted">
              {jobCertificates.map((c) => (
                <li key={c.id}>
                  {c.certificateNumber} — {String(c.payload.certificateTitle ?? c.typeId)}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button className="w-full sm:w-auto" onClick={handleDownloadReport}>
            <Download className="h-4 w-4" />
            Download final report (PDF)
          </Button>
          <Button
            variant="secondary"
            className="w-full sm:w-auto"
            onClick={() => router.push(`/plans/${plan.id}`)}
          >
            Back to plan
          </Button>
        </div>
      </div>
    );
  }

  const currentStep = steps[stepIndex];
  const isLastStep = stepIndex === steps.length - 1;

  return (
    <div className="pb-28 md:pb-6">
      <FieldWorkStepper steps={steps} currentIndex={stepIndex} />

      <Card className="mt-6">
        <WizardStepContent
          stepId={currentStep.id}
          data={data}
          site={site}
          onChange={(next) => {
            setData(next);
            setError(null);
          }}
        />
        {error && (
          <p className="mt-4 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
      </Card>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-surface/95 px-4 py-4 backdrop-blur-md pb-[max(1rem,env(safe-area-inset-bottom))] md:static md:mt-6 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <div className="mx-auto flex max-w-3xl gap-3">
          <Button
            type="button"
            variant="secondary"
            className="min-h-12 flex-1 text-base"
            disabled={stepIndex === 0}
            onClick={goBack}
          >
            Back
          </Button>
          <Button
            type="button"
            className="min-h-12 flex-[2] text-base"
            onClick={goNext}
          >
            {isLastStep ? "Complete job" : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}
