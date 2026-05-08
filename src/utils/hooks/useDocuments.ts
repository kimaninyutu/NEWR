import { useEffect } from "react";

const useDocumentTitle = (title: string) => {
  useEffect(() => {
    document.title = title;
    window.dispatchEvent(new Event("documentTitleChanged"));
  }, [title]);
};

export default useDocumentTitle;
