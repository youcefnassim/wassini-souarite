import { Suspense } from "react";
import LoginAdminPage from "./page";

export const metadata = {
  title: "Admin Login – americanadz",
  robots: { index: false, follow: false },
};

export default function LoginAdminLayout() {
  return (
    <Suspense>
      <LoginAdminPage />
    </Suspense>
  );
}

