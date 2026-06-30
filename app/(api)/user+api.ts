import { getSql, isDatabaseConnectionError } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const sql = getSql();
    const { name, email, clerkId } = await request.json();

    if (!name || !email || !clerkId) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const response = await sql`
      INSERT INTO users (
        name, 
        email, 
        clerk_id
      ) 
      VALUES (
        ${name}, 
        ${email},
        ${clerkId}
     );`;

    return new Response(JSON.stringify({ data: response }), {
      status: 201,
    });
  } catch (error) {
    console.error("Error creating user:", error);

    if (isDatabaseConnectionError(error)) {
      return Response.json(
        {
          error:
            "Database connection failed. Check DATABASE_URL in your .env file.",
        },
        { status: 503 },
      );
    }

    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
