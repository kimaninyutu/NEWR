import { InvoiceCard } from "./cards";

// Simple SVG Icons matching the image colors
const RevenueIcon = () => (
  <svg
    width="19"
    height="19"
    viewBox="0 0 19 19"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M6.24998 11.3876C6.24998 12.4615 7.12054 13.332 8.19442 13.332H9.99998C11.1506 13.332 12.0833 12.3993 12.0833 11.2487C12.0833 10.0981 11.1506 9.16536 9.99998 9.16536H8.33331C7.18272 9.16536 6.24998 8.23262 6.24998 7.08203C6.24998 5.93144 7.18272 4.9987 8.33331 4.9987H10.1389C11.2128 4.9987 12.0833 5.86926 12.0833 6.94314M9.16665 3.7487V4.9987M9.16665 13.332V14.582M17.5 9.16536C17.5 13.7677 13.769 17.4987 9.16665 17.4987C4.56427 17.4987 0.833313 13.7677 0.833313 9.16536C0.833313 4.56299 4.56427 0.832031 9.16665 0.832031C13.769 0.832031 17.5 4.56299 17.5 9.16536Z"
      stroke="#363146"
      stroke-width="1.66667"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const OutstandingIcon = () => (
  <svg
    width="15"
    height="19"
    viewBox="0 0 15 19"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M9.16665 1.05664V4.49876C9.16665 4.96547 9.16665 5.19882 9.25747 5.37708C9.33737 5.53388 9.46485 5.66137 9.62165 5.74126C9.79991 5.83209 10.0333 5.83209 10.5 5.83209H13.9421M9.16665 13.332H4.16665M10.8333 9.9987H4.16665M14.1666 7.48889V13.4987C14.1666 14.8988 14.1666 15.5989 13.8942 16.1337C13.6545 16.6041 13.272 16.9865 12.8016 17.2262C12.2668 17.4987 11.5668 17.4987 10.1666 17.4987H4.83331C3.43318 17.4987 2.73312 17.4987 2.19834 17.2262C1.72793 16.9865 1.34548 16.6041 1.1058 16.1337C0.833313 15.5989 0.833313 14.8988 0.833313 13.4987V4.83203C0.833313 3.4319 0.833313 2.73183 1.1058 2.19705C1.34548 1.72665 1.72793 1.3442 2.19834 1.10451C2.73312 0.832031 3.43318 0.832031 4.83331 0.832031H7.50979C8.12127 0.832031 8.42701 0.832031 8.71473 0.901106C8.96982 0.962348 9.21368 1.06336 9.43736 1.20043C9.68965 1.35504 9.90584 1.57122 10.3382 2.0036L12.9951 4.66046C13.4275 5.09284 13.6436 5.30903 13.7982 5.56132C13.9353 5.785 14.0363 6.02886 14.0976 6.28395C14.1666 6.57167 14.1666 6.87741 14.1666 7.48889Z"
      stroke="#DA6D1F"
      stroke-width="1.66667"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const OverdueIcon = () => (
  <svg
    width="19"
    height="17"
    viewBox="0 0 19 17"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M9.38617 6.25214V9.58548M9.38617 12.9188H9.3945M8.23227 1.99525L1.3782 13.8341C0.998025 14.4908 0.807939 14.8191 0.836034 15.0886C0.860538 15.3236 0.98368 15.5372 1.17481 15.6761C1.39394 15.8355 1.77333 15.8355 2.5321 15.8355H16.2402C16.999 15.8355 17.3784 15.8355 17.5975 15.6761C17.7887 15.5372 17.9118 15.3236 17.9363 15.0886C17.9644 14.8191 17.7743 14.4908 17.3941 13.8341L10.5401 1.99525C10.1613 1.34094 9.97186 1.01379 9.72475 0.903914C9.5092 0.80807 9.26313 0.80807 9.04759 0.903914C8.80048 1.01379 8.61107 1.34094 8.23227 1.99525Z"
      stroke="#F04C4C"
      stroke-width="1.66667"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const PaidIcon = () => (
  <svg
    width="19"
    height="19"
    viewBox="0 0 19 19"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M17.5 8.40347V9.17013C17.499 10.9672 16.9171 12.7157 15.8411 14.155C14.7651 15.5943 13.2527 16.6472 11.5295 17.1567C9.80619 17.6662 7.96438 17.605 6.27873 16.9823C4.59307 16.3595 3.15388 15.2085 2.1758 13.701C1.19772 12.1935 0.73316 10.4102 0.851398 8.61706C0.969636 6.82394 1.66434 5.11707 2.8319 3.75103C3.99946 2.38498 5.57732 1.43295 7.33016 1.03692C9.083 0.640893 10.9169 0.822082 12.5583 1.55347M17.5 2.4987L9.16667 10.8404L6.66667 8.34036"
      stroke="#0DB200"
      stroke-width="1.66667"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

export const CardWrapper = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <InvoiceCard
        title="Total Revenue"
        value="$120,000"
        subtitle="10 invoices"
        bottomText="+12.4% vs last month"
        bottomTextType="positive"
        icon={<RevenueIcon />}
      />
      <InvoiceCard
        title="Outstanding"
        value="$2,356M"
        subtitle="5 Invoices"
        bottomText="-3.2% vs last month"
        bottomTextType="negative"
        icon={<OutstandingIcon />}
      />
      <InvoiceCard
        title="Overdue"
        value="2 Invoice"
        subtitle="Immediate attention"
        bottomTextType="neutral"
        icon={<OverdueIcon />}
      />
      <InvoiceCard
        title="Paid Invoice"
        value="$150,000.00"
        subtitle="3 invoices settled"
        bottomText="+14.8% vs last month"
        bottomTextType="positive"
        icon={<PaidIcon />}
      />
    </div>
  );
};

export default CardWrapper;