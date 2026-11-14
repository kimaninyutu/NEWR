import useDocumentTitle from "@/utils/hooks/useDocuments";
import { Link, useSearchParams } from "react-router";

const SessionExpiredPage = () => {
  useDocumentTitle("Rolla Business - Session Expired");
  const [params] = useSearchParams();
  const isIdle = params.get("reason") === "idle";
  // Keep ?redirect= so login can return the user to where they were.
  const rest = new URLSearchParams(params);
  rest.delete("reason");
  const search = rest.toString() ? `?${rest.toString()}` : "";

  return (
    <div className="flex min-h-[calc(100dvh-128px)] items-center justify-center">
      <section
        className="w-full max-w-[520px] mx-auto pt-8 pb-16 text-center"
        aria-labelledby="session-title">
        <svg
          className="mx-auto mb-[30px] block h-[220px] w-[220px] md:h-[280px] md:w-[280px]"
          aria-hidden="true"
          width="278"
          height="274"
          viewBox="0 0 278 274"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M69.3171 44.4729C69.3171 44.4729 111.029 76.1264 174.441 16.9401C230.757 -35.6217 276.741 47.3091 277.063 87.0233C277.479 138.469 220.746 179.633 248.279 213.423C275.811 247.213 193.678 303.012 149.412 254.722C94.3465 194.65 79.4288 243.458 48.0419 243.458C25.5151 243.458 -20.7344 187.485 10.4974 145.843C36.7786 110.801 22.4453 99.1718 15.5042 87.0233C5.49157 69.5026 29.2698 21.9463 69.3171 44.4729Z"
            fill="#EEEEF4"
          />
          <path
            d="M227.791 65.4688H47.7939C43.141 65.4688 39.3691 69.2406 39.3691 73.8935V197.362C39.3691 202.015 43.141 205.787 47.7939 205.787H227.791C232.444 205.787 236.216 202.015 236.216 197.362V73.8935C236.216 69.2406 232.444 65.4688 227.791 65.4688Z"
            fill="white"
          />
          <path
            d="M209.675 102.797H65.8869C62.56 102.797 59.863 105.494 59.863 108.821V187.284C59.863 190.611 62.56 193.308 65.8869 193.308H209.675C213.002 193.308 215.699 190.611 215.699 187.284V108.821C215.699 105.494 213.002 102.797 209.675 102.797Z"
            fill="#EEEEF4"
          />
          <path
            d="M236.216 89.1141V74.0325C236.219 72.9243 236.003 71.8265 235.581 70.8018C235.159 69.7771 234.539 68.8458 233.756 68.0612C232.973 67.2766 232.044 66.6541 231.02 66.2293C229.997 65.8046 228.899 65.5859 227.791 65.5859H47.7939C46.6857 65.5859 45.5884 65.8046 44.5649 66.2293C43.5413 66.6541 42.6116 67.2766 41.829 68.0612C41.0464 68.8458 40.4263 69.7771 40.0042 70.8018C39.5821 71.8265 39.3663 72.9243 39.3692 74.0325V89.3105L236.216 89.1141Z"
            fill="#7F7897"
          />
          <path
            d="M139.768 140.773V150.958M139.768 161.143H139.793M136.242 127.765L115.299 163.94C114.137 165.947 113.556 166.95 113.642 167.773C113.717 168.491 114.093 169.144 114.677 169.569C115.347 170.056 116.506 170.056 118.825 170.056H160.711C163.03 170.056 164.189 170.056 164.859 169.569C165.443 169.144 165.819 168.491 165.894 167.773C165.98 166.95 165.399 165.947 164.237 163.94L143.294 127.765C142.136 125.766 141.558 124.766 140.803 124.431C140.144 124.138 139.392 124.138 138.733 124.431C137.978 124.766 137.4 125.766 136.242 127.765Z"
            stroke="#514A68"
            strokeWidth="5.09268"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="54.6474" cy="78.5683" r="4.36515" fill="#D9D9D9" />
          <circle cx="67.7431" cy="78.5683" r="4.36515" fill="#D9D9D9" />
          <circle cx="80.8395" cy="78.5683" r="4.36515" fill="#D9D9D9" />
        </svg>
        <div className="flex flex-col justify-center items-center">
          <h1
            id="session-title"
            className="mb-3 text-2xl leading-8 font-semibold">
            {isIdle ? "Signed out for inactivity" : "Session Expired"}
          </h1>
          <p className="mb-8 text-left text-base text-black">
            {isIdle
              ? "You were signed out because you were inactive for a while. For your security, please log in again to continue."
              : "For your security, your session has ended. Please log in again to continue."}
          </p>
          <Link
            to={`/auth/login${search}`}
            replace
            className="inline-flex min-h-11 items-center justify-center rounded px-[18px] py-2.5 text-sm font-semibold text-white bg-[#3C329D] transition-colors duration-150 hover:bg-[#282170] focus-visible:outline-2 focus-visible:outline-[#3C329D] focus-visible:outline-offset-4">
            Login Again
          </Link>
        </div>
      </section>
    </div>
  );
};

export default SessionExpiredPage;
