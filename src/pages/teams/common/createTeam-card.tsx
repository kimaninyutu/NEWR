import React from "react";

interface CardProps {
  id: string;
  title: string;
  info: string;
  imgUrl: string;
  selected?: boolean;
  onSelect?: () => void;
}

const CreateTeamCard = ({
  id,
  title,
  info,
  imgUrl,
  selected,
  onSelect,
}: CardProps) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`w-[294px] h-[340px] bg-white border rounded-lg transition-all duration-300 flex flex-col items-center p-6 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#3C329D] ${
        selected
          ? "border-[#3C329D]"
          : "border-[#DFDFEA] hover:border-[#3C329D]"
      }`}>
      <div className="w-[150px] my-4">
        <img
          src={imgUrl}
          alt={`${id}-icon`}
          className={`w-full object-cover ${selected ? "opacity-100" : "opacity-50"}`}
        />
      </div>

      <div className="flex flex-col items-center ">
        <p className="text-(--color-text-heading) text-lg font-semibold">
          {title}
        </p>

        <p className="mt-4 text-(--color-text-body) text-base text-center">
          {info}
        </p>
      </div>
    </button>
  );
};

export default CreateTeamCard;
