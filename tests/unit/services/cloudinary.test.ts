import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("cloudinary", () => ({
	v2: {
		config: vi.fn(),
		uploader: {
			upload: vi.fn(),
		},
	},
}));

vi.mock("fs/promises", () => ({
	default: {
		unlink: vi.fn(),
	},
}));

vi.mock("../logger.ts", () => ({
	default: {
		info: vi.fn(),
		error: vi.fn(),
	},
}));

import { uploadToCloudinary } from "../../../src/services/cloudinary.ts";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";

describe("uploadToCloudinary", () => {
	const mockFilePath = "uploads/temp-image.jpg";

	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("upload the file to Cloudinary, delete the local file, and return a secure_url", async () => {
		const mockCloudinaryResult = {
			public_id: "announcements/sample_id",
			secure_url: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
			bytes: 12345,
			format: "jpg",
		};

		vi.mocked(cloudinary.uploader.upload).mockResolvedValue(
			mockCloudinaryResult as any,
		);
		vi.mocked(fs.unlink).mockResolvedValue(undefined);

		const result = await uploadToCloudinary(mockFilePath);

		expect(cloudinary.uploader.upload).toHaveBeenCalledTimes(1);
		expect(cloudinary.uploader.upload).toHaveBeenCalledWith(mockFilePath, {
			folder: "announcements",
		});
		expect(fs.unlink).toHaveBeenCalledTimes(1);
		expect(fs.unlink).toHaveBeenCalledWith(mockFilePath);
		expect(result).toBe(mockCloudinaryResult.secure_url);
	});

	it("має delete local file and throw error", async () => {
		const mockError = new Error("Cloudinary upload failed");

		vi.mocked(cloudinary.uploader.upload).mockRejectedValue(mockError);
		vi.mocked(fs.unlink).mockResolvedValue(undefined);

		await expect(uploadToCloudinary(mockFilePath)).rejects.toThrow(
			"Cloudinary upload failed",
		);
		expect(fs.unlink).toHaveBeenCalledTimes(1);
		expect(fs.unlink).toHaveBeenCalledWith(mockFilePath);
	});
});
