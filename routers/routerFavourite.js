const express = require("express");
const router = express.Router();

const {
    verifyToken,
    requireRole
} = require("../middleware/authMiddleware");

const {
    addFavourite,
    removeFavourite,
    getMyFavourites,
    getFavouriteStatus
} = require("../controllers/controllerFavourite");

router.use(verifyToken, requireRole("citizen"));

router.get("/mine", getMyFavourites);
router.get("/:vendorId", getFavouriteStatus);
router.post("/:vendorId", addFavourite);
router.delete("/:vendorId", removeFavourite);

module.exports = router;