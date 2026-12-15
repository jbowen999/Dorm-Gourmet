import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import AuthForm from "../components/AuthForm.jsx";
import { useDocumentTitle } from "../utils/useDocumentTitle.js";

export default function Login() {
  const { login } = useAuth();
  useDocumentTitle("Log in");
  return (
    <AuthForm
      title="Log in"
      intro="Log in to post recipes and reviews, and to edit your own."
      mode="login"
      submitLabel="Log in"
      onSubmit={login}
    >
      No account yet? <Link to="/register">Sign up</Link>
    </AuthForm>
  );
}
