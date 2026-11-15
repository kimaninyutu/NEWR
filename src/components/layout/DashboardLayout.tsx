import React, { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/utils/lib/store/store";
import {
  connectionLost,
  connectionRestored,
  resetConnection,
} from "@/utils/lib/store/network-store/networkSlice";
import { canReachServer, watchConnection } from "@/utils/lib/connection";
import NoConnection from "@/components/shared/no-connection";

export const DashboardLayout: React.FC = () => {
  const dispatch = useDispatch();
  const isOffline = useSelector((state: RootState) => state.network.isOffline);
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // While this layout is up, loads that fail for lack of a connection are
    // held and replayed on recovery (see api.ts). Leaving it releases them.
    const stopWatching = watchConnection();
    return () => {
      stopWatching();
      dispatch(resetConnection());
    };
  }, [dispatch]);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsSidebarOpen(false);
  }

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    // Each page gets a fresh start: its own loads bring No Connection back if
    // the server is still unreachable. This also clears a flag left by a page
    // outside the dashboard. Skipped while the browser knows it is offline.
    if (navigator.onLine) dispatch(resetConnection());
  }, [pathname, dispatch]);

  useEffect(() => {
    const handleOffline = () => {
      dispatch(connectionLost());
    };
    const handleOnline = async () => {
      if (await canReachServer()) dispatch(connectionRestored());
    };
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, [dispatch]);

  return (
    <div className="flex h-screen w-full bg-[#F8FAFC]">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen((prev) => !prev)} />
        <main
          id="dashboard-scroll-container"
          ref={mainRef}
          className="flex-1 overflow-y-auto p-2 md:p-8 ">
          {isOffline && <NoConnection />}
          {/* Hidden, never unmounted, while offline: the page keeps its state
              and anything typed, and its held loads finish on reconnect. */}
          <div className={isOffline ? "hidden" : "contents"}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
