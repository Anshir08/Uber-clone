import { getSql, isDatabaseConnectionError, MOCK_DRIVERS } from "@/lib/db";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    console.warn("DATABASE_URL missing — returning mock drivers.");
    return Response.json({ data: MOCK_DRIVERS, fallback: true });
  }

  try {
    const sql = getSql();
    const response = await sql`SELECT * FROM drivers`;

    return Response.json({ data: response });
  } catch (error) {
    console.error("Error fetching drivers:", error);

    if (isDatabaseConnectionError(error)) {
      console.warn(
        "Database unreachable — returning mock drivers. Verify DATABASE_URL uses the Neon pooler URL and your network can reach Neon.",
      );
      return Response.json({ data: MOCK_DRIVERS, fallback: true });
    }

    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
