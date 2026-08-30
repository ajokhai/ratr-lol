"use client";

import { motion, AnimatePresence } from "framer-motion";
import PostCard, { PostCardData } from "./PostCard";

export default function AnimatedPostGrid({
  posts,
}: {
  posts: PostCardData[];
}) {
  return (
    <motion.div
      layout
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
    >
      <AnimatePresence mode="popLayout">
        {posts.map((post, index) => (
          <motion.div
            key={post.id}
            layout
            initial={{ opacity: 0, scale: 0.92, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -15 }}
            transition={{
              layout: { type: "spring", damping: 28, stiffness: 220 },
              opacity: { duration: 0.25, delay: index * 0.03 },
              scale: { duration: 0.25 },
            }}
          >
            <PostCard post={post} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
