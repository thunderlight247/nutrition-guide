import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { client } from "@/sanity/client";
import { postQuery, postSlugsQuery } from "@/sanity/queries";
import { urlFor } from "@/sanity/image";
import PortableTextBody from "@/components/blog/PortableTextBody";
import WhatsAppButton from "@/components/WhatsAppButton";
import { business } from "@/data/business";

export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await client.fetch(postSlugsQuery);
  if (!Array.isArray(slugs)) return [];
  return slugs.filter(Boolean).map((slug: string) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await client.fetch(postQuery, { slug: params.slug });

  if (!post) {
    return {};
  }

  const description =
    post.excerpt ||
    `Read ${post.title} on nutrition, healthy eating, and wellness in Ghana.`;
  const image = post.mainImage
    ? urlFor(post.mainImage).width(1200).auto("format").url()
    : undefined;

  return {
    title: `${post.title} | Nutrition Guide Blog`,
    description,
    alternates: {
      canonical: `/blog/${params.slug}`,
    },
    openGraph: {
      title: post.title,
      description,
      url: `/blog/${params.slug}`,
      type: "article",
      ...(image && { images: [image] }),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await client.fetch(postQuery, { slug: params.slug });

  if (!post) {
    notFound();
  }

  const whatsappMessage = `Hi ${business.ownerHandle}, I read your article "${post.title}" and I would love to get personalized guidance.`;

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <article className="flex-grow mx-auto w-full max-w-3xl section-pad py-12 sm:py-16">
        <div className="mb-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-clay hover:text-clay-dark transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to all articles
          </Link>
        </div>

        <header className="mb-8">
          {post.publishedAt && (
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-stone mb-3">
              Published on{" "}
              {new Date(post.publishedAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </div>
          )}

          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-cocoa leading-[1.15]">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-4 text-lg text-cocoa/75 leading-relaxed">
              {post.excerpt}
            </p>
          )}
        </header>

        {post.mainImage && (
          <div className="relative h-64 sm:h-80 md:h-[420px] w-full rounded-2xl overflow-hidden mb-10 border border-cocoa/10 bg-sand/30 shadow-sm">
            <Image
              src={urlFor(post.mainImage)
                .width(1400)
                .auto("format")
                .url()}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        )}

        <div className="bg-ivory p-6 sm:p-10 md:p-12 rounded-2xl shadow-sm border border-cocoa/10 mb-12">
          <PortableTextBody value={post.body} />
        </div>

        {/* WhatsApp Conversion Funnel Box */}
        <div className="bg-moss rounded-2xl p-8 sm:p-10 text-ivory text-center shadow-lg shadow-moss/15">
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ivory mb-3">
            Ready to Transform Your Health?
          </h3>
          <p className="text-ivory/85 mb-7 max-w-lg mx-auto leading-relaxed">
            Get personalized meal plans and expert nutrition coaching tailored
            specifically for your body and lifestyle.
          </p>
          <WhatsAppButton
            ctaId={`blog-post-${params.slug}`}
            label="Chat on WhatsApp"
            message={whatsappMessage}
            variant="light"
            destination="whatsapp"
          />
        </div>
      </article>
    </div>
  );
}
