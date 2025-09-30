import express from "express";
import cors from "cors"
import cookieParser from "cookie-parser";


const app = express()
// If behind a proxy (e.g., Vercel/Render) allow secure cookies over HTTPS
app.set('trust proxy', 1);

// CORS (Cross-Origin Resource Sharing) Middleware Configuration
// This middleware controls which websites can make requests to our server from different domains
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
    .split(/[,\s]+/)
    .filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        // Allow non-browser tools (no origin) and matching origins
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        console.warn("Blocked by CORS origin:", origin);
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
}));

//common Middlewares

//We will also add some express middlewares to make it more secure 
app.use(express.json({ limit: '16kb' }))
app.use(express.urlencoded({ extended: true, limit: '16kb' }))//Extended: true means the latest version of express will be used to encode the url like the the spaces will be encoded as %20 instead of +

//We will be serving some static files
app.use(express.static('public'))
app.use(cookieParser())

//import routes

import healthcheckRoute from "./routes/healthcheck.route.js"
import userRoute from "./routes/user.route.js"
import videoRouter from "./routes/video.route.js"
import commentRouter from "./routes/comment.route.js"
import likeRouter from "./routes/like.route.js"
import playlistRouter from "./routes/playlist.route.js"
import subscriptionRouter from "./routes/subscription.route.js"
import tweetRouter from "./routes/tweet.route.js"
import dashboardRouter from "./routes/dashboard.route.js"
import { errorHandler } from "./middlewares/error.middleware.js";// This middleware is used for error handling 
// import uploadRoute from "./routes/upload.route.js"

app.use("/healthcheck", healthcheckRoute)


// basic health route for root requests (e.g. browser hitting http://localhost:<port>)
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "VidTube API is running",
        documentation: "https://github.com/Debanjan110d/https---github.com-Debanjan110d-VidTube"
    });
});

//routes 

app.use("/api/v1/healthcheck", healthcheckRoute)
app.use("/api/v1/users", userRoute)
app.use("/api/v1/videos", videoRouter)
app.use("/api/v1/comments", commentRouter)
app.use("/api/v1/likes", likeRouter)
app.use("/api/v1/playlist", playlistRouter)
app.use("/api/v1/subscriptions", subscriptionRouter)
app.use("/api/v1/tweets", tweetRouter)
app.use("/api/v1/dashboard", dashboardRouter)
// app.use("/api/v1/upload", uploadRoute)



app.use(errorHandler)// This middleware is not mandetory but it is a good practice
export { app }



