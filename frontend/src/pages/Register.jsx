import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import AuthForm from "../components/AuthForm.jsx";
import { useDocumentTitle } from "../utils/useDocumentTitle.js";

export default function Register() {
  // Keep where RequireAuth was sending the user when switching forms.
  const location = useLocation();
  const { register } = useAuth();
  useDocumentTitle("Sign up");
  return (
    <AuthForm
      title="Create an account"
      intro="Pick a username and password. Anyone can browse; an account lets you share what you cook."
      mode="register"
      submitLabel="Create account"
      onSubmit={register}
    >
      Already have an account?{" "}
      <Link to="/login" state={location.state}>
        Log in
      </Link>
    </AuthForm>
  );
}
