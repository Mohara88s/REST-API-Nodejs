import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import jwt from "jsonwebtoken";

vi.mock("../../../prisma/client.ts", () => ({
	default: {
		refreshToken: {
			create: vi.fn(),
		},
	},
}));

import { createTokens } from "../../../src/services/auth.ts";
import prisma from "../../../prisma/client.ts";

describe("createTokens", () => {
	const originalEnv = process.env;

	beforeEach(() => {
		vi.clearAllMocks();
		process.env = { ...originalEnv, JWT_SECRET: "test-secret-key" };
	});

	afterEach(() => {
		process.env = originalEnv;
	});

	it("should generate tokens and save refresh token to database", async () => {
		const userId = 1;

		vi.mocked(prisma.refreshToken.create).mockResolvedValue({} as any);

		const result = await createTokens(userId);

		expect(result.accessToken).toBeDefined();
		const decoded = jwt.verify(
			result.accessToken,
			"test-secret-key",
		) as jwt.JwtPayload;
		expect(decoded.sub).toBe(String(userId));

		expect(result.refreshToken).toBeDefined();
		expect(result.refreshToken).toHaveLength(80);

		expect(prisma.refreshToken.create).toHaveBeenCalledTimes(1);
		expect(prisma.refreshToken.create).toHaveBeenCalledWith({
			data: {
				userId,
				token: result.refreshToken,
				expiresAt: expect.any(Date),
			},
		});
	});
});
