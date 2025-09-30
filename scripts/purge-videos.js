#!/usr/bin/env node
/**
 * Purge all videos (DB + Cloudinary assets + like records)
 * VERY DESTRUCTIVE. Requires ALLOW_DANGEROUS_ACTIONS=true in src/.env
 * Run with: npm run purge:videos
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Video } from '../src/models/video.model.js';
import { Like } from '../src/models/like.models.js';
import { delete_from_cloudinary } from '../src/utils/cloudinary.js';
import { DB_NAME } from '../src/constants.js';

dotenv.config({ path: 'src/.env' });

if (process.env.ALLOW_DANGEROUS_ACTIONS !== 'true') {
    console.error('Refusing to purge: ALLOW_DANGEROUS_ACTIONS is not true');
    process.exit(1);
}

if (!process.env.MONGO_URI) {
    console.error('MONGO_URI missing. Aborting.');
    process.exit(1);
}

async function run() {
    const uri = `${process.env.MONGO_URI}/${DB_NAME}`;
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    const videos = await Video.find({}, { videoFile: 1, thumbnail: 1 });
    console.log(`Found ${videos.length} videos to purge`);

    let deleted = 0;
    for (const v of videos) {
        try {
            if (v.videoFile?.public_id) await delete_from_cloudinary(v.videoFile.public_id);
            if (v.thumbnail?.public_id) await delete_from_cloudinary(v.thumbnail.public_id);
            await Like.deleteMany({ video: v._id });
            await Video.deleteOne({ _id: v._id });
            deleted++;
        } catch (e) {
            console.warn('Failed to purge video', v._id.toString(), e.message);
        }
    }

    console.log(`Purged ${deleted} videos.`);
    await mongoose.disconnect();
    console.log('Done.');
}

run().catch(e => {
    console.error('Fatal purge error:', e);
    process.exit(1);
});
