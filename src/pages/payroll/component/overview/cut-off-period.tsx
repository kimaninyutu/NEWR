interface CutOffPeriodProps {
  days: number;
  hours: number;
  minutes: number;
}

const TimeUnit = ({ value, label }: { value: number; label: string }) => (
  <div className="flex flex-col items-center gap-1">
    <p className="h3 text-[#363146] ">{value}</p>
    <p className="font-normal leading-none text-[#363146] ">{label}</p>
  </div>
);

export const CutOffPeriod = ({ days, hours, minutes }: CutOffPeriodProps) => (
  <section aria-label="Cut-Off Period" className="bg-white">
    <h2 className="body-md font-semibold  text-[#514A68] ">Cut-Off Period</h2>
    <div className="flex items-start justify-between gap-2 mt-1">
      <TimeUnit value={days} label="Days" />
      <span
        aria-hidden="true"
        className=" h3 font-semibold leading-none text-[#363146] ">
        :
      </span>
      <TimeUnit value={hours} label="Hours" />
      <span
        aria-hidden="true"
        className=" h3 font-semibold leading-none text-[#363146] ">
        :
      </span>
      <TimeUnit value={minutes} label="Minutes" />
    </div>
  </section>
);
