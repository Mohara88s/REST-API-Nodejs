import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../app.ts";
import prisma from "../../prisma/client.ts";

describe("Announcements API", () => {
	describe("GET /api/announcements", () => {
		it("Returns an empty list when there are no announcements in the database", async () => {
			const response = await request(app).get("/api/announcements");

			expect(response.status).toBe(200);
			expect(response.body.data).toEqual([]);
			expect(response.body.pagination.total).toBe(0);
		});
	});
});
