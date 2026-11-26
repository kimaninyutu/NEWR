import { useState } from "react";
import axios from "axios";
import { apiError } from "@/api/hooks/api-error";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import OtpInput from "@/components/shared/otp-input";
import { useModal } from "@/utils/hooks/useModal";
import type { PayrollProcessedRun } from "@/utils/lib/types/payroll.types";
import { usePayrollApi } from "../../../common/use-payroll-api";

interface ProcessOtpModalProps {
  runId: string;
  /** From "Process: start"; the emailed code confirms it. */
  confirmToken: string;
  onProcessed: (run: PayrollProcessedRun) => void;
  /** The rates or the token expired: the run must be reviewed again. */
  onExpired: (reason: string) => void;
}

const DIGIT_COUNT = 6;

/** 410: the locked rates expired. 429: three wrong codes expired the token. */
const needsNewReview = (failure: unknown) =>
  axios.isAxiosError(failure) &&
  (failure.response?.status === 410 || failure.response?.status === 429);

export const ProcessOtpModal = ({
  runId,
  confirmToken,
  onProcessed,
  onExpired,
}: ProcessOtpModalProps) => {
  const { closeModal } = useModal();
  const payroll = usePayrollApi();
  const confirming = useGuardedMutation();
  const resending = useGuardedMutation();
  const [digits, setDigits] = useState<string[]>(Array(DIGIT_COUNT).fill(""));
  const [touched, setTouched] = useState(false);
  const [resent, setResent] = useState("");

  const processPath = `runs/${encodeURIComponent(runId)}/process`;
  const code = digits.join("");
  const incomplete = code.length !== DIGIT_COUNT;

  const submit = () => {
    setTouched(true);
    if (incomplete) return;
    void confirming.run(
      () =>
        payroll
          .post<{ run: PayrollProcessedRun }>(`${processPath}/confirm`, {
            confirm_token: confirmToken,
            code,
          })
          .catch((failure: unknown) => {
            if (!needsNewReview(failure)) throw failure;
            closeModal();
            onExpired(apiError(failure));
            return null;
          }),
      (response) => {
        if (!response) return;
        closeModal();
        onProcessed(response.data.data.run);
      },
    );
  };

  const resend = () => {
    setResent("");
    void resending.run(
      () => payroll.post(`${processPath}/resend-otp`, { confirm_token: confirmToken }),
      ({ data }) => setResent(data.message),
    );
  };

  const error = confirming.error || resending.error;

  return (
    <section className="w-[calc(100vw-32px)] max-w-[402px] rounded-sm bg-white p-6 shadow-xl">
      <div className="flex items-center justify-between">
        <h2 className="body-lg-semibold text-[#1D1A27]">Transaction OTP</h2>
        <button type="button" aria-label="Close" onClick={closeModal}>
          <CloseIcon />
        </button>
      </div>

      <p className="mt-4 body-sm text-[#363146]">
        Please enter the OTP code sent to your email to verify and complete this
        transaction. The code is valid for a short time.
      </p>

      <div className="mt-8 space-y-3">
        <label className="block body-xs-semibold text-[#1D1A27]">
          Enter 6-digit code
        </label>
        <OtpInput
          digits={digits}
          onChange={setDigits}
          digitCount={DIGIT_COUNT}
          hasError={touched && incomplete}
        />
        {touched && incomplete && (
          <p className="body-xs text-[#F04C4C]">
            Verification code is required
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 body-sm text-(--color-text-error)">
          {error}
        </p>
      )}
      {resent && <p className="mt-4 body-sm text-[#078900]">{resent}</p>}

      <p className="mt-6 text-center body-sm text-[#363146]">
        Didn&rsquo;t receive the code?{" "}
        <button
          type="button"
          disabled={resending.busy}
          onClick={resend}
          className="body-sm-semibold text-[#3C329D] disabled:opacity-50">
          Resend code
        </button>
      </p>

      <div className="mt-6 flex items-center gap-3">
        <Button color="WHITE" size="SMALL" className="flex-1" onClick={closeModal}>
          Cancel
        </Button>
        <Button size="SMALL" className="flex-1" disabled={confirming.busy} onClick={submit}>
          Process Pay Run
        </Button>
      </div>
    </section>
  );
};
