import { PasswordTool } from "@/components/tools/password-tool";

export const metadata = {
  title: "Password & Passphrase Generator",
  description:
    "Generate cryptographically secure passwords or memorable passphrases locally in your browser.",
};

export default function PasswordPage() {
  return <PasswordTool />;
}
