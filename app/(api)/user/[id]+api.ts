import { getSql, isDatabaseConnectionError } from "@/lib/db";

export async function GET(_: Request, { id }: { id: string }) {
  if (!id) {
    return Response.json({ error: "Missing user id" }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return Response.json({ data: null });
  }

  try {
    const sql = getSql();
    const response = await sql`
      SELECT name, email
      FROM users
      WHERE clerk_id = ${id}
      LIMIT 1
    `;

    return Response.json({ data: response[0] ?? null });
  } catch (error) {
    console.error("Error fetching user:", error);

    if (isDatabaseConnectionError(error)) {
      return Response.json({ data: null });
    }

    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
