const monthlyStats = [
  {
    id: 1,
    title: "Deposits",
    value: "$50,000",
  },
  {
    id: 2,
    title: "Withdrawals",
    value: "$20,000",
  },
  {
    id: 3,
    title: "Exchange",
    value: "$20,500",
  },
];

const DashboardMonthlyStats = () => {
  return (
    <div className="flex flex-col gap-4 w-full md:w-[393px] h-fit md:h-[272px] rounded bg-white p-6">
      <p className="text-(--color-text-body) body-md font-semibold mb-3">
        Monthly Stats
      </p>

      <div className="flex flex-col gap-4">
        {monthlyStats.map((stat) => (
            <div key={stat.id} className="flex items-center justify-between gap-4">
            <p className="text-(--color-text-body) body-md font-medium">{stat.title}</p>
                <span className="border border-[#EEEEF4] border-dashed w-full" />
            <p className="text-(--color-text-body) heading-sm font-semibold">
              {stat.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardMonthlyStats;
