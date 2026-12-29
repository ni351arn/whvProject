import { redirect } from "next/navigation";

// The app starts on the dashboard. Redirecting on the server avoids loading the unused
// 3D landing page (three.js) just to leave it right away.
export default function Home() {
  redirect("/dashboard");
}
