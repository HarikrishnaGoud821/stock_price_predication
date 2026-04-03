import clientPromise from "@/lib/mongodb";
import type { MongoClient } from "mongodb";

export async function GET() {
  const client: MongoClient = await clientPromise;
  const db = client.db("stock_app");

  return Response.json({
    message: "MongoDB Connected ✅",
  });
}