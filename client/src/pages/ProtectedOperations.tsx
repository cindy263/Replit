import { useAuth } from "@/hooks/useAuth";
import OperationsLogin from "./OperationsLogin";
import OperationsManager from "./OperationsManager";

export default function ProtectedOperations() {
  const { isAuthenticated, isLoading, login } = useAuth();

  if (isLoading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <OperationsLogin onAuthenticate={login} />;
  }

  return <OperationsManager />;
}
