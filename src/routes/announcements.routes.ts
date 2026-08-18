import { Router } from "express";
import {
	getAnnouncements,
	getAnnouncementById,
	createAnnouncement,
	updateAnnouncement,
	deleteAnnouncement,
} from "../controllers/announcements.controller.ts";
import {
	validateQuery,
	validateParams,
	validateBody,
} from "../middleware/validate.ts";
import authenticate from "../middleware/authenticate.ts";
import {
	GetAnnouncementsQuerySchema,
	AnnouncementIdParamSchema,
	CreateAnnouncementSchema,
	UpdateAnnouncementSchema,
} from "../validators/announcements.validator.ts";

import { upload } from "../middleware/upload.ts";

const router = Router();

router.get("/", validateQuery(GetAnnouncementsQuerySchema), getAnnouncements);

router.get(
	"/:id",
	validateParams(AnnouncementIdParamSchema),
	getAnnouncementById,
);

router.post(
	"/",
	authenticate,
	upload.single("image"),
	validateBody(CreateAnnouncementSchema),
	createAnnouncement,
);

router.patch(
	"/:id",
	authenticate,
	validateParams(AnnouncementIdParamSchema),
	upload.single("image"),
	validateBody(UpdateAnnouncementSchema),
	updateAnnouncement,
);

router.delete(
	"/:id",
	authenticate,
	validateParams(AnnouncementIdParamSchema),
	deleteAnnouncement,
);

export default router;
