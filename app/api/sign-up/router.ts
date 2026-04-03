import clientPromise from "@/lib/mongodb";

export async function POST(request: Request) {
  const { email, password, name } = await request.json();
  const client = await clientPromise;
  const db = client.db("stock_app");
  const users = db.collection("users");

  const existingUser = await users.findOne({ email });
  if (existingUser) {
    return new Response(JSON.stringify({ error: "User already exists" }), { status: 422 });
  }

  const result = await users.insertOne({ email, password, name });
  return new Response(JSON.stringify({ message: "Sign-up successful", userId: result.insertedId }), { status: 201 });
}