// For the root route, I’m keeping things simple and redirecting straight to /login. That keeps the entry point clean and makes the real auth flow live on its own route.
import { redirect } from "next/navigation";

// Keep the root URL simple and send users to the actual login screen.
export default function HomePage() {
  redirect("/login");
}
