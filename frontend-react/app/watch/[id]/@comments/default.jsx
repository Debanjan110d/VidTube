// Placeholder default component to satisfy Next.js parallel route slot resolution.
// If you don't intend to use a separate parallel route for comments, you can
// either keep this harmless file (prevents the warning) or delete the entire
// `@comments` folder. The main watch page already renders <VideoComments />.

export default function DefaultCommentsSlot() {
  // Returning null keeps layout clean while silencing the warning:
  // "No default component was found for a parallel route..."
  return null;
}
