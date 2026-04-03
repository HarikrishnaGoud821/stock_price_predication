// app/api/test/route.ts
import clientPromise from "@/lib/mongodb";

export async function GET() {
  const client = await clientPromise;
  const db = client.db("stock_app");
  const collection = db.collection("testCollection");
  const data = await collection.find({}).toArray();

  return new Response(JSON.stringify(data), { status: 200 });
}

export async function POST(request: Request) {
  const client = await clientPromise;
  const db = client.db("stock_app");
  const collection = db.collection("testCollection");
  const body = await request.json();

  const result = await collection.insertOne(body);
  return new Response(JSON.stringify(result), { status: 201 });
}