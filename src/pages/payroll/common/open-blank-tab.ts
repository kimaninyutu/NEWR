/**
 * Opens an empty tab now, while the click still counts as the user's: popup
 * blockers stop tabs opened later, once a document's link has arrived. Null
 * when the browser blocked it.
 */
export const openBlankTab = () => {
  const tab = window.open("", "_blank");
  // The document page must not reach back into this one.
  if (tab) tab.opener = null;
  return tab;
};
