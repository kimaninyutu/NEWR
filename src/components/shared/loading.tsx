import { RollaLoader } from "@/components/shared/rolla-loader";
interface LoadingProps {
  message: string;
}

const Loading = ({ message }: LoadingProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div className="bg-white rounded w-[373px] h-[190px] p-8 shadow-xl flex flex-col items-center text-center">
        <RollaLoader size={56} className="mb-4" />
        <p className="text-[#363146] text-sm mb-8">{message}</p>
      </div>
    </div>
  );
};

export default Loading;
