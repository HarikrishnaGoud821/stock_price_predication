// app/api/sign-in/route.ts
import clientPromise from "@/lib/mongodb";

export async function POST(request: Request) {
  const { email, password } = await request.json();
  const client = await clientPromise;
  const db = client.db("stock_app");
  const users = db.collection("users");

  const user = await users.findOne({ email });
  if (!user || user.password !== password) {
    return new Response(JSON.stringify({ error: "Invalid email or password" }), { status: 401 });
  }

  return new Response(JSON.stringify({ message: "Sign-in successful", user }), { status: 200 });
}