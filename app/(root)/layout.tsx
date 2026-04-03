import Header from "@/components/Header";
import { auth } from "@/lib/better-auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const Layout = async ({ children }: { children: React.ReactNode }) => {
    const session = auth ? await auth.api.getSession({ headers: await headers() }) : null;

    // Redirect if not logged in
    if (!session?.user) redirect('/sign-in');

    const { id, name, email } = session.user;
    const user = { id, name, email };

    return (
        <>
            <title>Stock Price Prediction</title>
            <meta name="description" content="Predict stock prices using advanced analytics and AI." />
            <main className="min-h-screen text-gray-400">
                <Header user={user} />
                <div className="px-6 py-8">
                    {children}
                </div>
            </main>
        </>
    );
};

export default Layout;