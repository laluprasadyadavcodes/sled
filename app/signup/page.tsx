import { AuthScreen } from "../login/form";

export const metadata = { title: "Create your Sled account" };

export default function SignupPage() {
  return <AuthScreen mode="signup" />;
}
