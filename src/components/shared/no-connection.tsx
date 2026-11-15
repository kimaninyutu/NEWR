import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import Button from "@/components/shared/form/button";
import { canReachServer } from "@/utils/lib/connection";
import { connectionRestored } from "@/utils/lib/store/network-store/networkSlice";

// While this screen is up, check quietly in the background as well.
const AUTO_RETRY_MS = 15_000;

const NoConnection = () => {
  const dispatch = useDispatch();
  const [isChecking, setIsChecking] = useState(false);
  const pending = useRef<Promise<boolean> | null>(null);

  const check = useCallback(
    async (showProgress: boolean) => {
      const run = () => {
        pending.current ??= canReachServer().finally(() => {
          pending.current = null;
        });
        return pending.current;
      };

      // A background check never stacks on one already running. A press of
      // Try again always gets an answer: it waits for the running check and,
      // since that one may have started before the network came back, checks
      // once more if it failed.
      const joined = pending.current !== null;
      if (joined && !showProgress) return;
      if (showProgress) setIsChecking(true);

      let reachable = await run();
      if (!reachable && joined) reachable = await run();

      // Restoring unmounts this screen, so only reset state when staying.
      if (reachable) dispatch(connectionRestored());
      else if (showProgress) setIsChecking(false);
    },
    [dispatch],
  );

  useEffect(() => {
    const id = window.setInterval(() => check(false), AUTO_RETRY_MS);
    return () => window.clearInterval(id);
  }, [check]);

  return (
    <div
      role="alert"
      className="flex min-h-full items-center justify-center py-16 text-center">
      <div className="flex flex-col items-center">
        <img
          src="/assets/no-connection.svg"
          alt=""
          aria-hidden="true"
          className="mb-6 h-auto w-[220px] md:w-[266px]"
        />
        <h1 className="mb-2 text-lg font-semibold text-[#1D1A27]">
          No Connection
        </h1>
        <p className="mb-6 text-sm text-[#1D1A27]">
          Check your internet connection and try again.
        </p>
        <Button
          size="SMALL"
          disabled={isChecking}
          aria-busy={isChecking}
          onClick={() => check(true)}>
          {isChecking ? "Trying again..." : "Try again"}
        </Button>
      </div>
    </div>
  );
};

export default NoConnection;
