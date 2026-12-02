import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { client } from "@/sanity/client";
import { postsQuery } from "@/sanity/queries";
import { urlFor } from "@/sanity/image";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Nutrition & Wellness Blog in Ghana",
  description:
    "Practical nutrition, healthy eating, and wellness advice for everyday life in Ghana.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Nutrition & Wellness Blog in Ghana",
    description:
      "Practical nutrition, healthy eating, and wellness advice for everyday life in Ghana.",
    url: "/blog",
    type: "website",
  },
};

export default async function BlogIndexPage() {
  const posts = await client.fetch(postsQuery);
  const validPosts = Array.isArray(posts)
    ? posts.filter((post: any) => Boolean(post?.slug?.current))
    : [];

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <div className="flex-grow mx-auto w-full max-w-content section-pad py-14 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-clay">
            Expert Advice &amp; Insights
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-cocoa mt-3">
            The Nutrition Guide Blog
          </h1>
          <p className="text-stone text-base sm:text-lg mt-4 leading-relaxed">
            Discover practical tips for healthy eating, weight management, and
            vibrant wellness tailored for real life in Ghana.
          </p>
        </div>

        {validPosts.length === 0 ? (
          <div className="text-center py-16 px-6 bg-ivory rounded-2xl border border-cocoa/10 shadow-sm max-w-xl mx-auto">
            <p className="text-stone text-lg">
              No blog posts published yet. Check back soon or visit the studio
              to create your first post!
            </p>
            <Link
              href="/studio"
              className="inline-block mt-6 bg-moss text-ivory px-6 py-3 rounded-full text-sm font-medium hover:bg-moss-dark transition-colors"
            >
              Open Sanity Studio
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {validPosts.map((post: any) => (
              <article
                key={post._id}
                className="group bg-ivory rounded-2xl border border-cocoa/10 shadow-sm overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-cocoa/20"
              >
                {post.mainImage && (
                  <Link
                    href={`/blog/${post.slug.current}`}
                    className="relative h-52 w-full bg-sand/40 overflow-hidden block"
                  >
                    <Image
                      src={urlFor(post.mainImage)
                        .width(800)
                        .height(520)
                        .auto("format")
                        .url()}
                      alt={post.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </Link>
                )}
                <div className="p-6 sm:p-7 flex flex-col flex-grow">
                  {post.publishedAt && (
                    <div className="text-xs font-medium uppercase tracking-wider text-stone mb-2.5">
                      {new Date(post.publishedAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  )}
                  <h2 className="font-display text-xl sm:text-[22px] font-semibold leading-snug text-cocoa mb-3 line-clamp-2">
                    <Link
                      href={`/blog/${post.slug.current}`}
                      className="hover:text-clay transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  {post.excerpt && (
                    <p className="text-cocoa/75 text-sm leading-relaxed mb-6 line-clamp-3 flex-grow">
                      {post.excerpt}
                    </p>
                  )}
                  <Link
                    href={`/blog/${post.slug.current}`}
                    className="mt-auto inline-flex items-center gap-1.5 text-moss font-semibold text-sm hover:text-moss-dark transition-colors"
                  >
                    Read Full Article
                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
