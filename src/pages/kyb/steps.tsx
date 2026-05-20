import BusinessDetailsForm from "./components/business-detail-form";
import BusinessDocuments from "./components/business-document";
import BusinessOwnersForm from "./components/business-owners-form";
import ReviewDocuments from "./components/review-document";

export const steps = [
  {
    title: "Business Details",
    desc: "Provide your core business information",
    component: <BusinessDetailsForm />,
    fields: [],
  },
  {
    title: "Business Owners Details",
    desc: "Add individuals who own or control the business",
    component: <BusinessOwnersForm />,
    fields: [],
  },
  {
    title: "Business Documents",
    desc: "Upload official business registration and licensing documents",
    component: <BusinessDocuments />,
    fields: [],
  },
  {
    title: "Review and Submit",
    desc: "Review your information before submitting for verification",
    component: <ReviewDocuments />,
    fields: [],
  },
];
