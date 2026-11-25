import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Input from "@/components/shared/form/input";
import Toggle from "@/components/shared/form/toggle";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import useRequest from "@/api/hooks/useRequest";
import { settingsService } from "@/api/services/settings.service";
import {
  selectAuthUser,
  setTwoFaState,
} from "@/utils/lib/store/auth-store/authSlice";
import TwoFaEmailSetupModal from "./modals/two-fa-email-setup-modal";
import TwoFaAppSetupModal from "./modals/two-fa-app-setup-modal";
import ChangeTwoFaMethodModal from "./modals/change-two-fa-method-modal";
import DisableTwoFaModal from "./modals/disable-two-fa-modal";
import BackupCodesModal from "./modals/backup-codes-modal";
import DeleteAccountModal from "./modals/delete-account-modal";
import { PasswordCriteria } from "@/components/shared/form/password-criteria";

type PasswordField = "current_password" | "password" | "password_confirmation";

const SecurityTab = () => {
  const { openModal } = useModal();
  const { showSuccess, showError } = useToast();
  const dispatch = useDispatch();
  const account = useSelector(selectAuthUser);

  // Change Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<
    Partial<Record<PasswordField, string>>
  >({});

  const { queryFn: changePassword, loading: isUpdatingPassword } = useRequest(
    settingsService.changePassword,
    "",
  );

  // 2FA
  const [twoFaEnabled, setTwoFaEnabled] = useState(
    account?.two_fa_enabled ?? false,
  );
  const [twoFaMethod, setTwoFaMethod] = useState<"email" | "app" | null>(
    account?.two_fa_method ?? null,
  );
  const [isSettingUp2Fa, setIsSettingUp2Fa] = useState(false);
  const twoFaToggleOn = twoFaEnabled || isSettingUp2Fa;

  const canUpdatePassword =
    !isUpdatingPassword &&
    !!currentPassword &&
    !!newPassword &&
    !!confirmPassword;

  const handleUpdatePassword = () => {
    setPasswordFieldErrors({});

    if (newPassword !== confirmPassword) {
      showError("New passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      showError("Password must be at least 8 characters.");
      return;
    }

    changePassword(
      {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      },
      {
        onSuccess: (_, message) => {
          showSuccess(message || "Password changed successfully.");
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
        },
        onError: (message, errors) => {
          if (errors) {
            setPasswordFieldErrors(
              errors as Partial<Record<PasswordField, string>>,
            );
          }
          showError(message);
        },
      },
    );
  };

  const handleTwoFaToggle = (value: boolean) => {
    if (!value) {
      if (twoFaEnabled) {
        openModal(
          <DisableTwoFaModal
            method={twoFaMethod ?? "app"}
            onDisabled={() => {
              setTwoFaEnabled(false);
              setTwoFaMethod(null);
              dispatch(
                setTwoFaState({ two_fa_enabled: false, two_fa_method: null }),
              );
              showSuccess("2FA disabled.");
            }}
          />,
        );
        return;
      }
      setIsSettingUp2Fa(false);
      return;
    }
    setIsSettingUp2Fa(true);
  };

  const handleEmailMethodClick = () => {
    openModal(
      <TwoFaEmailSetupModal
        onSetupComplete={() => {
          setTwoFaEnabled(true);
          setTwoFaMethod("email");
          setIsSettingUp2Fa(false);
          dispatch(
            setTwoFaState({ two_fa_enabled: true, two_fa_method: "email" }),
          );
          showSuccess("2FA enabled.");
        }}
        onCancel={() => setIsSettingUp2Fa(false)}
      />,
    );
  };

  const handleAppMethodClick = () => {
    openModal(
      <TwoFaAppSetupModal
        onSetupComplete={() => {
          setTwoFaEnabled(true);
          setTwoFaMethod("app");
          setIsSettingUp2Fa(false);
          dispatch(
            setTwoFaState({ two_fa_enabled: true, two_fa_method: "app" }),
          );
          showSuccess("2FA enabled.");
        }}
        onCancel={() => setIsSettingUp2Fa(false)}
      />,
    );
  };

  const handleChangeMethod = () => {
    if (!twoFaMethod) return;
    openModal(
      <ChangeTwoFaMethodModal
        currentMethod={twoFaMethod}
        onChanged={(m) => {
          setTwoFaMethod(m);
          dispatch(setTwoFaState({ two_fa_enabled: true, two_fa_method: m }));
          showSuccess("2FA method changed.");
        }}
      />,
    );
  };

  const handleDeleteAccount = () => {
    openModal(<DeleteAccountModal />);
  };

  return (
    <div className="w-full space-y-4 p-6 bg-white">
      {/* Change Password */}
      <div>
        <div className="p-6">
          <h3 className="body-md font-semibold text-(--color-text-heading)">
            Change Password
          </h3>
        </div>

        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              name="current_password"
              label="Current Password"
              type="password"
              showPasswordToggle
              autoComplete="off"
              placeholder="***********************"
              value={currentPassword}
              hasError={!!passwordFieldErrors.current_password}
              errorMessage={passwordFieldErrors.current_password}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                setPasswordFieldErrors((prev) => ({
                  ...prev,
                  current_password: undefined,
                }));
              }}
            />
            <Input
              name="new_password"
              label="New Password"
              type="password"
              showPasswordToggle
              autoComplete="new-password"
              placeholder="***********************"
              value={newPassword}
              hasError={!!passwordFieldErrors.password}
              errorMessage={passwordFieldErrors.password}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setPasswordFieldErrors((prev) => ({
                  ...prev,
                  password: undefined,
                }));
              }}
            />
          </div>
          <PasswordCriteria password={newPassword} />

          <div className="sm:w-1/2 sm:pr-2">
            <Input
              name="confirm_password"
              label="Confirm New Password"
              type="password"
              showPasswordToggle
              autoComplete="new-password"
              placeholder="***********************"
              value={confirmPassword}
              hasError={!!passwordFieldErrors.password_confirmation}
              errorMessage={passwordFieldErrors.password_confirmation}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setPasswordFieldErrors((prev) => ({
                  ...prev,
                  password_confirmation: undefined,
                }));
              }}
            />
          </div>

          <button
            onClick={handleUpdatePassword}
            disabled={!canUpdatePassword}
            className="mb-6 w-full flex-1 rounded-lg bg-[#3C329D] px-4 py-2.5 h-9 body-xs font-semibold text-white hover:bg-[#282170] transition-colors focus:outline-none focus:ring-2 focus:ring-[#3C329D] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
            {isUpdatingPassword ? "Updating..." : "Update Password"}
          </button>
        </div>
      </div>

      {/* 2FA Setup */}
      <div className="my-4 space-y-5">
        <div className="p-6">
          <h3 className="body-md font-semibold text-(--color-text-heading)">
            2FA Setup
          </h3>
        </div>

        <div className="px-6 pb-6 space-y-8">
          {/* Enable toggle row */}
          <div className="flex justify-between items-start">
            <div>
              <p className="body-sm font-medium text-(--color-text-body)">
                {twoFaEnabled ? "Disable" : "Enable"} 2 Factor Authentication
              </p>
              <p className="body-xs text-(--color-text-caption) mt-1">
                {twoFaEnabled
                  ? "Disabling this removes an extra layer of security from your account"
                  : "Enabling this adds an extra layer of security to your account"}
              </p>
            </div>
            <Toggle checked={twoFaToggleOn} onChange={handleTwoFaToggle} />
          </div>

          {/* 2FA Method — always visible */}
          <div>
            <p className="body-xs font-medium text-(--color-text-body) mb-3">
              2FA Method
            </p>

            <div
              className={`space-y-6 ${!twoFaToggleOn ? "opacity-50 pointer-events-none" : ""}`}>
              {/* Email Verification */}
              {(twoFaMethod === "email" || twoFaMethod === null) && (
                <label
                  onClick={
                    twoFaMethod === "email" ? undefined : handleEmailMethodClick
                  }
                  className={`flex items-center justify-between gap-3 p-4 border rounded-lg transition-colors border-[#DFDFEA] ${
                    twoFaMethod === "email"
                      ? "cursor-default"
                      : "cursor-pointer"
                  }`}>
                  <div className="flex flex-col items-start gap-1">
                    <div className="flex items-center gap-1.5">
                      <img
                        src="/assets/svg/mail.svg"
                        className="h-5 w-5 shrink-0"
                        alt=""
                      />
                      <p className="body-sm font-medium text-[#1D1A27]">
                        Email Verification
                      </p>
                      {twoFaMethod === "email" && (
                        <span className="body-xs-semibold text-[#3C329D] bg-[#F1EFFB] px-2 py-0.5 rounded-full">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="body-xs text-[#514A68] mt-0.5">
                      We'll send a 6 digit code to your email every time you
                      sign up, no extra app required
                    </p>
                  </div>
                  <div
                    className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                      twoFaMethod === "email"
                        ? "bg-[#3C329D] border-none"
                        : "border-gray-300"
                    }`}>
                    {twoFaMethod === "email" && (
                      <div className="w-3 h-3 rounded-full bg-white flex items-center justify-center"></div>
                    )}
                  </div>
                </label>
              )}

              {/* Authentication App */}
              {(twoFaMethod === "app" || twoFaMethod === null) && (
                <label
                  onClick={
                    twoFaMethod === "app" ? undefined : handleAppMethodClick
                  }
                  className={`flex items-center justify-between gap-3 p-4 border rounded-lg transition-colors border-[#DFDFEA] ${
                    twoFaMethod === "app" ? "cursor-default" : "cursor-pointer"
                  }`}>
                  <div className="flex flex-col items-start gap-1">
                    <div className="flex items-center gap-1.5">
                      <img
                        src="/assets/svg/phone.svg"
                        className="h-5 w-5 shrink-0"
                        alt=""
                      />
                      <p className="body-sm font-medium text-[#1D1A27]">
                        Authentication App
                      </p>
                      {twoFaMethod === "app" && (
                        <span className="body-xs-semibold text-[#3C329D] bg-[#F1EFFB] px-2 py-0.5 rounded-full">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="body-xs text-[#514A68] mt-0.5">
                      Use an authentication app like Google Authenticator to
                      generate time-based codes
                    </p>
                  </div>
                  <div
                    className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                      twoFaMethod === "app"
                        ? "bg-[#3C329D] border-none"
                        : "border-gray-300"
                    }`}>
                    {twoFaMethod === "app" && (
                      <div className="w-3 h-3 rounded-full bg-white flex items-center justify-center"></div>
                    )}
                  </div>
                </label>
              )}
            </div>
          </div>
        </div>

        {(twoFaMethod === "app" || twoFaMethod === "email") && (
          <div className="flex flex-col sm:flex-row items-start gap-3 sm:items-center justify-between mb-7 px-6">
            <div>
              <button
                onClick={handleChangeMethod}
                className="flex-1 rounded-lg bg-gray-100 px-4 py-2.5 h-9 body-xs font-semibold text-gray-700 hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300">
                Change Method
              </button>
            </div>

            <button
              type="button"
              className="body-sm-semibold text-[#3C329D] cursor-pointer"
              onClick={() =>
                openModal(<BackupCodesModal method={twoFaMethod} />)
              }>
              Regenerate Backup Codes
            </button>
          </div>
        )}

        {/* Delete Account */}
        <div>
          <div className="p-6">
            <h3 className="body-md font-semibold text-(--color-text-heading)">
              Delete Account
            </h3>
          </div>

          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-red-50 border border-[#FF2454] rounded-lg">
              <div>
                <p className="body-sm font-semibold text-[#FF2454]">
                  Delete Account
                </p>
                <p className="body-xs text-[#FF2454] mt-0.5">
                  Permanently remove your account and all associated data.
                </p>
              </div>
              <button
                onClick={handleDeleteAccount}
                className="w-31 h-12 shrink-0 rounded-lg bg-[#FF2454] body-xs font-semibold text-white hover:bg-[#E51E4A]/80 transition-colors">
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityTab;
