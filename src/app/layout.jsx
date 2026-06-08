// This is the root layout for the App Router. I’m loading the global stylesheet here and wrapping the app in shared providers so auth state is available on every route.

// and app-wide providers are mounted once for every route.
import "../styles/globals.css";
import { Providers } from "../components/Providers";

export const metadata = {
  title: "Clean Login",
  description: "Firebase sign-in flow rebuilt on the Next.js App Router.",
  icons: {
    icon: "/favicon.svg",
  },
};

// The App Router layout is the shared wrapper for every route.
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
