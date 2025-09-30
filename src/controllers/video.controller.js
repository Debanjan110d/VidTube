import mongoose, { isValidObjectId } from "mongoose"
import { Video } from "../models/video.model.js"
import { Like } from "../models/like.models.js"
import { User } from "../models/user.models.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { upload_cloudinary, delete_from_cloudinary } from "../utils/cloudinary.js"

const getAllVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy = "createdAt", sortType = "desc", userId, includeUnpublished } = req.query
    //TODO: get all videos based on query, sort, pagination

    // Build match conditions - simple and clean
    const matchConditions = { isPublished: true };
    // Allow owner to request their drafts by passing includeUnpublished=true & userId=ownerId
    if (includeUnpublished === 'true' && userId && req.user && req.user._id?.toString() === userId) {
        delete matchConditions.isPublished; // remove filter so owner sees all
    }

    // Add search query if provided (for search functionality)
    if (query) {
        matchConditions.$or = [
            { title: { $regex: query, $options: "i" } },
            { description: { $regex: query, $options: "i" } }
        ];
    }

    // Add userId filter ONLY if someone specifically wants to see a user's channel
    if (userId) {
        if (!isValidObjectId(userId)) {
            console.warn('[getAllVideos] Ignoring invalid userId param:', userId);
        } else {
            matchConditions.owner = mongoose.Types.ObjectId(userId);
        }
    }

    // Build sort object - default random-ish (by creation time)
    const sortObject = {};
    if (sortBy) {
        sortObject[sortBy] = sortType === "asc" ? 1 : -1;
    } else {
        // For home page - mix it up! Not just newest first
        sortObject.createdAt = -1; // For now, but we can randomize later
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get videos with owner details
    const aggregationPipeline = [
        {
            $match: matchConditions
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "ownerDetails",
                pipeline: [
                    {
                        $project: {
                            username: 1,
                            "avatar.url": 1
                        }
                    }
                ]
            }
        },
        {
            $addFields: {
                ownerDetails: {
                    $first: "$ownerDetails"
                }
            }
        },
        {
            $sort: sortObject
        },
        {
            $skip: skip
        },
        {
            $limit: parseInt(limit)
        },
        {
            $project: {
                _id: 1,
                title: 1,
                description: 1,
                "thumbnail.url": 1,
                duration: 1,
                views: 1,
                createdAt: 1,
                ownerDetails: 1,
                isPublished: 1,
                videoFile: 1
            }
        }
    ];

    console.log('[getAllVideos] matchConditions:', matchConditions, 'page:', page, 'limit:', limit, 'userId:', userId, 'includeUnpublished:', includeUnpublished);

    let videos = await Video.aggregate(aggregationPipeline);

    // Attach like counts to each video
    const videoIds = videos.map(v => v._id);
    if (videoIds.length) {
        const likeCounts = await Like.aggregate([
            { $match: { video: { $in: videoIds } } },
            { $group: { _id: "$video", count: { $sum: 1 } } }
        ]);
        const likeMap = new Map(likeCounts.map(l => [l._id.toString(), l.count]));
        videos = videos.map(v => ({ ...v, likes: likeMap.get(v._id.toString()) || 0 }));
    }

    console.log('[getAllVideos] returned videos:', videos.length);

    // Get total count
    const totalVideos = await Video.countDocuments(matchConditions);

    return res
        .status(200)
        .json(new ApiResponse(200, {
            videos,
            totalVideos,
            totalPages: Math.ceil(totalVideos / parseInt(limit)),
            currentPage: parseInt(page)
        }, "Videos fetched successfully"));
})


const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description } = req.body

    // Validation
    if (!title || title.trim() === "") {
        throw new ApiError(400, "Title is required")
    }

    if (!description || description.trim() === "") {
        throw new ApiError(400, "Description is required")
    }

    // Check for video file (from multer middleware)
    const videoFileLocalPath = req.files?.videoFile?.[0]?.path
    if (!videoFileLocalPath) {
        throw new ApiError(400, "Video file is required")
    }

    // Check for thumbnail (from multer middleware)
    const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path
    if (!thumbnailLocalPath) {
        throw new ApiError(400, "Thumbnail is required")
    }

    // Upload to Cloudinary - THIS IS WHERE YOU UPLOAD TO CLOUDINARY
    const videoFile = await upload_cloudinary(videoFileLocalPath)
    const thumbnail = await upload_cloudinary(thumbnailLocalPath)

    if (!videoFile) {
        throw new ApiError(400, "Video upload to Cloudinary failed")
    }

    if (!thumbnail) {
        throw new ApiError(400, "Thumbnail upload to Cloudinary failed")
    }

    // Create video document in database
    // Previously we stored new videos as drafts (isPublished:false) which prevented them
    // from showing up in public listings. Requirement: "everyone should be able to see it".
    // So we now default to isPublished:true. If draft behavior is needed later we can accept
    // a form field like `publish=false` to override.
    const video = await Video.create({
        title: title.trim(),
        description: description.trim(),
        duration: videoFile.duration, // Cloudinary provides this
        videoFile: {
            url: videoFile.url,
            public_id: videoFile.public_id
        },
        thumbnail: {
            url: thumbnail.url,
            public_id: thumbnail.public_id
        },
        owner: req.user._id,
        isPublished: true
    })

    const createdVideo = await Video.findById(video._id).populate("owner", "username avatar")

    if (!createdVideo) {
        throw new ApiError(500, "Something went wrong while uploading video")
    }

    return res
        .status(201)
        .json(new ApiResponse(201, createdVideo, "Video uploaded successfully"))
})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    // Validate videoId
    if (!isValidObjectId(videoId)) {
        console.warn('[getVideoById] Invalid ObjectId received:', videoId);
        throw new ApiError(400, "Invalid video ID")
    }

    // Aggregate video with owner details (allow even unpublished for now)
    let video = [];
    try {
        const objectId = new mongoose.Types.ObjectId(videoId);
        video = await Video.aggregate([
            {
                $match: {
                    _id: objectId
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "owner",
                    foreignField: "_id",
                    as: "ownerDetails",
                    pipeline: [
                        {
                            $project: {
                                username: 1,
                                "avatar.url": 1
                            }
                        }
                    ]
                }
            },
            {
                $addFields: {
                    ownerDetails: {
                        $first: "$ownerDetails"
                    }
                }
            }
        ])
    } catch (e) {
        console.warn('[getVideoById] Aggregate path failed, falling back. Reason:', e.message);
    }

    let videoDoc = video?.[0];

    if (!videoDoc) {
        console.warn('[getVideoById] Aggregation returned no result, attempting direct findById for id=', videoId);
        videoDoc = await Video.findById(videoId).lean();
    }

    if (!videoDoc) {
        console.warn('[getVideoById] Video truly not found after fallback. id=', videoId);
        throw new ApiError(404, "Video not found");
    }

    if (!videoDoc.isPublished) {
        console.warn('[getVideoById] Warning: serving unpublished video id=', videoId);
    }

    // Increment views (safe fire & forget)
    Video.findByIdAndUpdate(videoId, { $inc: { views: 1 } }).catch(err => console.warn('[getVideoById] view increment failed', err.message));

    // Add to user's watch history if logged in
    if (req.user) {
        User.findByIdAndUpdate(req.user._id, { $addToSet: { watchHistory: videoId } })
            .catch(err => console.warn('[getVideoById] watchHistory push failed', err.message));
    }

    // Add like count for individual video view
    const likeCount = await Like.countDocuments({ video: videoId });
    videoDoc.likes = likeCount;

    return res
        .status(200)
        .json(new ApiResponse(200, videoDoc, "Video details fetched successfully"))
})

// Dangerous maintenance route to purge all videos & related likes + cloud assets.
// Must enable via env ALLOW_DANGEROUS_ACTIONS=true
const purgeAllVideos = asyncHandler(async (req, res) => {
    if (process.env.ALLOW_DANGEROUS_ACTIONS !== 'true') {
        throw new ApiError(403, 'Dangerous operations disabled');
    }

    const videos = await Video.find({}, { videoFile: 1, thumbnail: 1 });
    let deleted = 0;
    for (const v of videos) {
        try {
            if (v.videoFile?.public_id) await delete_from_cloudinary(v.videoFile.public_id);
            if (v.thumbnail?.public_id) await delete_from_cloudinary(v.thumbnail.public_id);
            await Like.deleteMany({ video: v._id });
            await Video.deleteOne({ _id: v._id });
            deleted++;
        } catch (err) {
            console.warn('[purgeAllVideos] Failed for', v._id.toString(), err.message);
        }
    }
    return res.status(200).json(new ApiResponse(200, { deleted }, 'All videos purged'));
});

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const { title, description } = req.body

    // Validate videoId
    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID")
    }

    // Find video and check ownership
    const video = await Video.findById(videoId)
    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You can only update your own videos")
    }

    // Prepare update object
    const updateFields = {}

    if (title && title.trim() !== "") {
        updateFields.title = title.trim()
    }

    if (description && description.trim() !== "") {
        updateFields.description = description.trim()
    }

    // Handle thumbnail update if provided
    if (req.file) {
        const thumbnailLocalPath = req.file.path
        const thumbnail = await upload_cloudinary(thumbnailLocalPath)

        if (!thumbnail) {
            throw new ApiError(400, "Thumbnail upload failed")
        }

        // Delete old thumbnail from cloudinary
        if (video.thumbnail?.public_id) {
            await delete_from_cloudinary(video.thumbnail.public_id)
        }

        updateFields.thumbnail = {
            url: thumbnail.url,
            public_id: thumbnail.public_id
        }
    }

    // Update video
    const updatedVideo = await Video.findByIdAndUpdate(
        videoId,
        { $set: updateFields },
        { new: true }
    ).populate("owner", "username avatar")

    return res
        .status(200)
        .json(new ApiResponse(200, updatedVideo, "Video updated successfully"))
})

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    // Validate videoId
    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID")
    }

    // Find video and check ownership
    const video = await Video.findById(videoId)
    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You can only delete your own videos")
    }

    // Delete video file from cloudinary
    if (video.videoFile?.public_id) {
        await delete_from_cloudinary(video.videoFile.public_id)
    }

    // Delete thumbnail from cloudinary
    if (video.thumbnail?.public_id) {
        await delete_from_cloudinary(video.thumbnail.public_id)
    }

    // Delete video from database
    await Video.findByIdAndDelete(videoId)

    // Remove from all users' watch history
    await User.updateMany({ watchHistory: videoId }, { $pull: { watchHistory: videoId } })

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Video deleted successfully"))
})

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    // Validate videoId
    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID")
    }

    // Find video and check ownership
    const video = await Video.findById(videoId)
    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You can only modify your own videos")
    }

    // Toggle publish status
    const updatedVideo = await Video.findByIdAndUpdate(
        videoId,
        { $set: { isPublished: !video.isPublished } },
        { new: true }
    ).populate("owner", "username avatar")

    const message = updatedVideo.isPublished ? "Video published successfully" : "Video unpublished successfully"

    return res
        .status(200)
        .json(new ApiResponse(200, updatedVideo, message))
})

// Explicit publish endpoint (idempotent) for future use
const publishVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID");
    }
    const video = await Video.findById(videoId);
    if (!video) {
        throw new ApiError(404, "Video not found");
    }
    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You can only publish your own videos");
    }
    if (video.isPublished) {
        return res.status(200).json(new ApiResponse(200, video, "Already published"));
    }
    video.isPublished = true;
    await video.save();
    return res.status(200).json(new ApiResponse(200, video, "Video published"));
});

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus,
    publishVideo,
    purgeAllVideos
}