import SubmitForm from "./components/submit-form";

const KybPage = () => {
  return (
    <div className="auth-background py-8">
      <div className="w-full md:w-[550px] bg-white border border-[#EEEEF4] rounded-lg p-8">
        <div className="flex items-center justify-center ">
          <img src="/assets/Logo 1.svg" alt="logo" />
        </div>
        <SubmitForm />
      </div>
    </div>
  );
};

export default KybPage;