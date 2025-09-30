import jwt from "jsonwebtoken";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
// we can directly export this too like this : export const verifyJWT = asyncHandler(async (req, res, next) => {})
const verifyJWT = asyncHandler(async (req, _, next) => {// There is no use of response here so its good to use _ instead of res

    // Safely extract token from (cookie OR body OR Authorization header). Use optional chaining to avoid
    // runtime errors like: Cannot read properties of undefined (reading 'accessToken') when cookies are missing.
    const token = req.cookies?.accessToken
        || req.body?.accessToken
        || req.header("Authorization")?.replace("Bearer ", ""); // NOTE: keep space after Bearer

    if (!token) {
        return next(new ApiError(401, "Unauthorized: token missing"));
    }
    try {
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

        const user = await User.findById(decodedToken._id).select("-password -refreshToken");
        if (!user) {
            throw new ApiError(401, "Unauthorized: user not found");
        }
        req.user = user;

        next();// to transfer the control to the next middleware


    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid access token");
    }
})

export { verifyJWT };