export const NotFound = () => {
  return (
    <div className="flex flex-col justify-center items-center h-screen">
      <div>
        <svg
          width="278"
          height="274"
          viewBox="0 0 278 274"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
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
            d="M155.047 133.133L124.491 163.689M124.491 133.133L155.047 163.689"
            stroke="#514A68"
            stroke-width="5.09268"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <circle cx="54.6474" cy="78.5683" r="4.36515" fill="#D9D9D9" />
          <circle cx="67.7431" cy="78.5683" r="4.36515" fill="#D9D9D9" />
          <circle cx="80.8395" cy="78.5683" r="4.36515" fill="#D9D9D9" />
        </svg>
      </div>
      <div className="my-5 flex flex-col items-center gap-4">
        <h2 className="text-6xl leading-18 text-[#363146] font-bold">404</h2>
        <p className="text-2xl font-semibold text-black leading-7">
          Page not found
        </p>
        <p className="text-base">
          We're sorry, the page you requested could not be found.
        </p>
      </div>
      <a
        href="/invoices"
        className="mb-6 rounded-lg bg-[#3C329D] px-4 py-2.5 body-xs font-semibold text-white hover:bg-[#282170] transition-colors focus:outline-none focus:ring-2 focus:ring-[#3C329D] focus:ring-offset-2"
      >
        Return to Back
      </a>
    </div>
  );
};
