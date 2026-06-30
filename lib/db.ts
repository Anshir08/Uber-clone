import { neon, neonConfig } from "@neondatabase/serverless";

import { Driver } from "@/types/type";

neonConfig.fetchConnectionCache = true;

export const MOCK_DRIVERS: Driver[] = [
  {
    driver_id: 1,
    first_name: "James",
    last_name: "Wilson",
    profile_image_url: "https://randomuser.me/api/portraits/men/32.jpg",
    car_image_url:
      "https://ucarecdn.com/a2dcf5d1-c045-46af-ab47-78c5b15b2fb5/",
    car_seats: 4,
    rating: 4.8,
  },
  {
    driver_id: 2,
    first_name: "David",
    last_name: "Brown",
    profile_image_url: "https://randomuser.me/api/portraits/men/33.jpg",
    car_image_url:
      "https://ucarecdn.com/a2dcf5d1-c045-46af-ab47-78c5b15b2fb5/",
    car_seats: 4,
    rating: 4.6,
  },
  {
    driver_id: 3,
    first_name: "Michael",
    last_name: "Johnson",
    profile_image_url: "https://randomuser.me/api/portraits/men/34.jpg",
    car_image_url:
      "https://ucarecdn.com/a2dcf5d1-c045-46af-ab47-78c5b15b2fb5/",
    car_seats: 4,
    rating: 4.7,
  },
];

export function getSql() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured");
  }

  return neon(databaseUrl);
}

export function isDatabaseConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const message = error.message.toLowerCase();
  const causeMessage =
    typeof (error as Error & { cause?: Error }).cause?.message === "string"
      ? (error as Error & { cause?: Error }).cause!.message.toLowerCase()
      : "";

  return (
    message.includes("database_url is not configured") ||
    message.includes("connecting to database") ||
    message.includes("fetch failed") ||
    message.includes("connect timeout") ||
    message.includes("econnrefused") ||
    message.includes("enotfound") ||
    causeMessage.includes("connect timeout") ||
    causeMessage.includes("fetch failed")
  );
}
