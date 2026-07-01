import Button from "@/components/shared/form/button";
import SubmitForm from "./components/submit-form";
import { useLogout } from "@/utils/hooks/useLogout";

const KybPage = () => {
  const { logout, isLoading } = useLogout();

  return (
    <div className="auth-background py-8">
      <div className="w-full md:w-[507px] bg-white border border-[#EEEEF4] rounded-lg p-4 md:p-10 mx-3 md:mx-[20px]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex-1 flex justify-center">
            <img src="/assets/Logo 1.svg" alt="logo" />
          </div>
        </div>
        <SubmitForm />
        <Button
          onClick={logout}
          disabled={isLoading}
          className="mt-6 w-full bg-transparent text-(--color-surface-button-default)">
          {isLoading ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </div>
  );
};

export default KybPage;