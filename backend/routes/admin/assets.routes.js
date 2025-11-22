import express from "express";
import uploadCloud from "../../middlewares/uploadCloud.js";
import { requireAdmin } from "../../middlewares/adminAuth.js";
import { requirePerm } from "../../helpers/permGuard.js";
import { PERMS } from "../../helpers/perms.js";     // <-- thêm dòng này
import * as ctrl from "../../controllers/admin/assets.controller.js";

const router = express.Router();

router.get("/", requireAdmin, requirePerm(PERMS.ASSET_READ), ctrl.list);
router.post("/", requireAdmin, requirePerm(PERMS.ASSET_WRITE), ctrl.create);
router.get("/:id", requireAdmin, requirePerm(PERMS.ASSET_READ), ctrl.detail);
router.put("/:id", requireAdmin, requirePerm(PERMS.ASSET_WRITE), ctrl.update);
router.delete("/:id", requireAdmin, requirePerm(PERMS.ASSET_WRITE), ctrl.remove);

router.post(
    "/upload",
    requireAdmin,
    requirePerm(PERMS.ASSET_WRITE),
    uploadCloud.fields([
        { name: "file", maxCount: 1 },
        { name: "files", maxCount: 10 },
    ]),
    ctrl.upload
);

export default router;
