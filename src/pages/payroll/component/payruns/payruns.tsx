import Button from "@/components/shared/form/button";

const PayRuns = () => {
  return (
    <div className="flex flex-col justify-center items-center h-[calc(100vh-64px)] gap-6">
      <img src="/public/assets/wallet.svg" alt="Wallet" />

      <div className="flex flex-col justify-center items-center gap-4">
        <h5 className="h5 text-(--color-text-heading)">
          No Pay Run Schedule Created
        </h5>
        <p className="text-(--color-text-body) text-start w-[346px]">
          For each pay group, you have to first create a pay run schedule. you
          can then process the next pay run.
        </p>
      </div>
      <Button>Create Pay run Schedule</Button>
    </div>
  );
};

export default PayRuns;
