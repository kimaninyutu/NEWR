import Button from "@/components/shared/form/button";
import useDocumentTitle from "@/utils/hooks/useDocuments";

const TeamsPage = () => {
  useDocumentTitle("Rolla Business - Teams");

  return (
    <div className="flex items-center justify-center">
      <div className="flex flex-col items-center justify-center">
        <div className="w-[227px]">
          <img
            src="/assets/teams-icon.svg"
            alt="team"
            className="w-full object-cover"
          />
        </div>
        <div className="my-8 space-y-4">
          <h5 className="text-(--color-text-heading) h5">
            Add New Hire to Rolla
          </h5>
          <p className="text-start text-(--color-text-body) body-md w-[317px] ">
            New team members will appear here when they are done with their
            onboarding
          </p>
        </div>

        <Button className="w-fit">
          Add New Hire
        </Button>
      </div>
    </div>
  );
};

export default TeamsPage;
