import Link from "next/link";
import { View } from "~/components/features/auth/ViewRender";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <p>My T3 App</p>
      <View
        auth={<Link href="/dashboard">Dashboard</Link>}
        guest={<Link href="/auth/sign-in">Sign In</Link>}
        loading={<p>Loading...</p>}
      />
    </div>
  );
}
