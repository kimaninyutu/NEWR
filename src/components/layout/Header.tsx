import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { initials } from "@/utils/utils";
import { useNavigate } from "react-router";
import NotificationsPanel from "./notifications-panel";
import useRequest from "@/api/hooks/useRequest";
import { notificationService } from "@/api/services/notification.service";
import type { RootState } from "@/utils/lib/store/store";

interface HeaderProps {
  onMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  // const user = useSelector(selectAuthUser);
  const { kybData } = useSelector((state: RootState) => state.business);
  const token = useSelector((state: RootState) => state.auth.token);
  const navigate = useNavigate();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const [displayTitle, setDisplayTitle] = useState(() => {
    const docTitle = document.title;
    return docTitle.includes(" - ")
      ? docTitle.split(" - ")[1]
      : docTitle || "Dashboard";
  });

  const businessName = kybData.business_name || kybData.business_name || "";

  const { queryFn: fetchUnreadCount } = useRequest(
    notificationService.list,
    "",
  );

  useEffect(() => {
    if (!token) return;
    fetchUnreadCount(
      { page: 1, limit: 1 },
      { onSuccess: (data) => setUnreadCount(data.pagination.unread_count) },
    );
  }, [fetchUnreadCount, token]);

  useEffect(() => {
    const updateTitle = () => {
      const docTitle = document.title;
      const newTitle = docTitle.includes(" - ")
        ? docTitle.split(" - ")[1]
        : docTitle;
      setDisplayTitle(newTitle || "Dashboard");
    };

    window.addEventListener("documentTitleChanged", updateTitle);
    return () =>
      window.removeEventListener("documentTitleChanged", updateTitle);
  }, []);

  useEffect(() => {
    if (!isNotificationsOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!notificationsRef.current?.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isNotificationsOpen]);

  return (
    <header className="h-16 px-4 md:px-8 flex items-center justify-between bg-white border-b border-gray-100 ">
      <button
        onClick={onMenuClick}
        aria-label="Toggle menu"
        className="md:hidden p-2 -ml-2 text-[var(--color-icon-default)] hover:bg-gray-50 rounded-full transition-colors flex items-center justify-center">
        <svg
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M2.75 6.41667H19.25M2.75 11H19.25M2.75 15.5833H19.25"
            stroke="#514A68"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <h1 className="hidden md:block text-xl font-semibold text-[var(--color-text-heading)]">
        {displayTitle}
      </h1>

      <div className="flex items-center justify-between gap-4">
        {/* Exchange Rates Button */}
        {/* <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-[var(--color-surface-button-sec-default)] hover:bg-[var(--color-surface-button-sec-hover)] text-[var(--color-text-body)] rounded-md transition-colors">
          <svg
            width="15"
            height="17"
            viewBox="0 0 15 17"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              d="M14.1667 12.4987H0.833336M4.16667 15.832L0.833336 12.4987L4.16667 9.16536M0.833336 4.16536H14.1667M10.8333 7.4987L14.1667 4.16536L10.8333 0.832031"
              stroke="#363146"
              stroke-width="1.66667"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          Exchange Rates
        </button> */}

        {/* Action Icons */}
        <div className="flex items-center gap-1 ml-2">
          {/* <button className="p-2 text-[var(--color-icon-default)] hover:bg-gray-50 rounded-full transition-colors flex items-center justify-center">
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M7.89 7.80078C8.12511 7.13245 8.58916 6.56889 9.19996 6.20991C9.81076 5.85094 10.5289 5.71972 11.2272 5.83949C11.9255 5.95927 12.5588 6.32231 13.0151 6.86431C13.4713 7.40631 13.7211 8.0923 13.72 8.80078C13.72 10.8008 10.72 11.8008 10.72 11.8008M10.8 15.8008H10.81M20.8 10.8008C20.8 16.3236 16.3229 20.8008 10.8 20.8008C5.27716 20.8008 0.800003 16.3236 0.800003 10.8008C0.800003 5.27793 5.27716 0.800781 10.8 0.800781C16.3229 0.800781 20.8 5.27793 20.8 10.8008Z"
                stroke="#514A68"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button> */}

          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              disabled={!token}
              onClick={() => setIsNotificationsOpen((prev) => !prev)}
              aria-label="Notifications"
              className="p-2 text-(--color-icon-default) hover:bg-gray-50 rounded-full transition-colors relative flex items-center justify-center">
              <svg
                width="20"
                height="22"
                viewBox="0 0 20 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M6.89318 19.8008C7.59831 20.4231 8.52456 20.8008 9.53901 20.8008C10.5535 20.8008 11.4797 20.4231 12.1848 19.8008M15.539 6.80078C15.539 5.20948 14.9069 3.68336 13.7816 2.55814C12.6564 1.43292 11.1303 0.800781 9.53901 0.800781C7.94771 0.800781 6.42158 1.43292 5.29636 2.55814C4.17115 3.68336 3.539 5.20948 3.539 6.80078C3.539 9.89097 2.75947 12.0067 1.88867 13.4062C1.15413 14.5867 0.786863 15.1769 0.80033 15.3415C0.815241 15.5239 0.853865 15.5934 1.00078 15.7024C1.13346 15.8008 1.7316 15.8008 2.92786 15.8008H16.1501C17.3464 15.8008 17.9445 15.8008 18.0772 15.7024C18.2241 15.5934 18.2628 15.5239 18.2777 15.3415C18.2911 15.1769 17.9239 14.5867 17.1893 13.4062C16.3185 12.0067 15.539 9.89097 15.539 6.80078Z"
                  stroke="#514A68"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>

              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-500 rounded-full border border-white"></span>
              )}
            </button>

            {token && isNotificationsOpen && (
              <div className="absolute right-0 top-full mt-2 z-50">
                <NotificationsPanel onUnreadCountChange={setUnreadCount} />
              </div>
            )}
          </div>
        </div>

        {/* User Profile */}
        <button
          title={businessName}
          type="button"
          onClick={() => navigate("/settings")}
          className="flex items-center justify-center w-9 h-9 ml-2 bg-gray-100 text-(--color-text-body) font-medium text-sm rounded-full hover:bg-gray-200 transition-colors">
          {businessName ? initials(businessName) : "?"}
        </button>
      </div>
    </header>
  );
};
