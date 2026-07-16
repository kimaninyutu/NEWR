import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { apiService } from "../lib/api";
import { clearAuthUser } from "../lib/store/auth-store/authSlice";
import { clearBusinessData } from "../lib/store/business-store/businessSlice";
import { useToast } from "./useToast";
import { getErrorMessage } from "../lib/error-utils";
import { useState } from "react";

export const useLogout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showSuccess } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const logout = async () => {
    setIsLoading(true);
    try {
      await apiService.logout();
    } catch (err) {
      console.warn("Backend logout failed:", getErrorMessage(err));
    } finally {
      dispatch(clearAuthUser());
      dispatch(clearBusinessData());

      setIsLoading(false);

      showSuccess("Session expired. Please log in again.");
      navigate("/auth/login", { replace: true });
    }
  };

  return { logout, isLoading };
};
