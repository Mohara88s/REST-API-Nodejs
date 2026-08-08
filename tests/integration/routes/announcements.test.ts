import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../../../app.ts";
import prisma from "../../../prisma/client.ts";
import { createAuthUser } from "../../helpers/auth.ts";

describe("Announcements API", () => {
	describe("GET /api/announcements", () => {
		it("Returns an empty list when there are no announcements in the database", async () => {
			const response = await request(app).get("/api/announcements");

			expect(response.status).toBe(200);
			expect(response.body.data).toEqual([]);
			expect(response.body.pagination.total).toBe(0);
		});
	});

	describe("POST /api/announcements", () => {
		let accessToken: string;

		beforeEach(async () => {
			const auth = await createAuthUser();
			accessToken = auth.accessToken;
		});

		it("creates announcemen with a valid token", async () => {
			const response = await request(app)
				.post("/api/announcements")
				.set("Authorization", `Bearer ${accessToken}`)
				.send({
					title: "Продам ноутбук ASUS",
					description: "Відмінний стан, 16GB RAM",
					price: 18000,
					category: "sale",
				});

			expect(response.status).toBe(201);
			expect(response.body).toHaveProperty("id");
			expect(response.body.title).toBe("Продам ноутбук ASUS");
			expect(response.body.user.username).toBe("testuser");
		});

		it("returns 401 without token", async () => {
			const response = await request(app).post("/api/announcements").send({
				title: "Продам ноутбук ASUS",
				description: "Відмінний стан, 16GB RAM",
				price: 18000,
				category: "sale",
			});

			expect(response.status).toBe(401);
		});

		it("returns 401 with invalid token", async () => {
			const response = await request(app)
				.post("/api/announcements")
				.set("Authorization", "Bearer invalid_token_here")
				.send({
					title: "Продам ноутбук ASUS",
					description: "Відмінний стан, 16GB RAM",
					price: 18000,
					category: "sale",
				});

			expect(response.status).toBe(401);
		});
	});

	describe("PATCH /api/announcements/:id", () => {
		let ownerToken: string;
		let otherUserToken: string;
		let announcementId: number;

		beforeEach(async () => {
			const owner = await createAuthUser({
				username: "owner",
				email: "owner@example.com",
			});
			ownerToken = owner.accessToken;

			const other = await createAuthUser({
				username: "other",
				email: "other@example.com",
			});
			otherUserToken = other.accessToken;

			const announcement = await prisma.announcement.create({
				data: {
					title: "Продам ноутбук ASUS",
					description: "Відмінний стан, 16GB RAM",
					price: 18000,
					category: "sale",
					userId: owner.user.id,
				},
			});
			announcementId = announcement.id;
		});

		it("allows the owner to update the announcement", async () => {
			const response = await request(app)
				.patch(`/api/announcements/${announcementId}`)
				.set("Authorization", `Bearer ${ownerToken}`)
				.send({ title: "Продам ноутбук ASUS VivoBook 16" });

			expect(response.status).toBe(200);
			expect(response.body.title).toBe("Продам ноутбук ASUS VivoBook 16");
		});

		it("returns 403 when trying to update someone else's announcement", async () => {
			const response = await request(app)
				.patch(`/api/announcements/${announcementId}`)
				.set("Authorization", `Bearer ${otherUserToken}`)
				.send({ title: "Продам ноутбук ASUS VivoBook 16" });

			expect(response.status).toBe(403);
		});

		it("returns 404 for nonexistent id", async () => {
			const response = await request(app)
				.patch("/api/announcements/999999")
				.set("Authorization", `Bearer ${ownerToken}`)
				.send({ title: "Продам ноутбук ASUS VivoBook 16" });

			expect(response.status).toBe(404);
		});
	});

	describe("POST /api/announcements - validation", () => {
		let accessToken: string;

		beforeEach(async () => {
			const auth = await createAuthUser();
			accessToken = auth.accessToken;
		});

		it("returns 422 if there are no required fields", async () => {
			const response = await request(app)
				.post("/api/announcements")
				.set("Authorization", `Bearer ${accessToken}`)
				.send({});

			expect(response.status).toBe(422);
			expect(response.body.error).toBe("Validation failed");
			expect(response.body.details).toHaveProperty("title");
			expect(response.body.details).toHaveProperty("description");
			expect(response.body.details).toHaveProperty("price");
			expect(response.body.details).toHaveProperty("category");
		});

		it("returns 422 if title is too short", async () => {
			const response = await request(app)
				.post("/api/announcements")
				.set("Authorization", `Bearer ${accessToken}`)
				.send({
					title: "ASUS",
					description: "Відмінний стан, 16GB RAM",
					price: 18000,
					category: "sale",
				});

			expect(response.status).toBe(422);
			expect(response.body.details).toHaveProperty("title");
		});

		it("returns 422 if price is negative", async () => {
			const response = await request(app)
				.post("/api/announcements")
				.set("Authorization", `Bearer ${accessToken}`)
				.send({
					title: "Продам ноутбук ASUS",
					description: "Відмінний стан, 16GB RAM",
					price: -18000,
					category: "sale",
				});

			expect(response.status).toBe(422);
			expect(response.body.details).toHaveProperty("price");
		});
	});
});
