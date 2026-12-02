import Image from "next/image";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { urlFor } from "@/sanity/image";

/**
 * Extracts natural width/height from a Sanity image asset _ref
 * (format: image-<id>-<width>x<height>-<ext>) so inline images
 * render at their original aspect ratio without forced cropping.
 */
function getSanityImageDimensions(ref?: string): {
  width: number;
  height: number;
} {
  if (!ref) return { width: 1200, height: 800 };
  const match = ref.match(/-(\d+)x(\d+)-/);
  if (!match) return { width: 1200, height: 800 };
  return {
    width: parseInt(match[1], 10),
    height: parseInt(match[2], 10),
  };
}

const portableTextComponents: PortableTextComponents = {
  block: {
    h1: ({ children }) => (
      <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-cocoa mt-10 mb-4 first:mt-0 leading-tight">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-cocoa mt-9 mb-3.5 first:mt-0 leading-snug">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="font-display text-xl sm:text-2xl font-semibold text-cocoa mt-7 mb-3 first:mt-0 leading-snug">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="font-display text-lg sm:text-xl font-semibold text-cocoa mt-6 mb-2.5 first:mt-0 leading-snug">
        {children}
      </h4>
    ),
    normal: ({ children, value }) => {
      const isEmpty =
        !value?.children ||
        value.children.every(
          (child: any) =>
            typeof child?.text === "string" && child.text.trim() === ""
        );

      if (isEmpty) {
        return <div className="h-4" aria-hidden="true" />;
      }

      return (
        <p className="text-base sm:text-[17px] leading-[1.78] text-cocoa/90 mb-5 last:mb-0">
          {children}
        </p>
      );
    },
    blockquote: ({ children }) => (
      <blockquote className="my-7 border-l-4 border-clay bg-sand/35 px-5 py-4 rounded-r-xl font-display text-lg sm:text-xl italic leading-relaxed text-cocoa/90">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="my-5 list-disc pl-6 space-y-2.5 text-base sm:text-[17px] leading-[1.75] text-cocoa/90 marker:text-clay">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="my-5 list-decimal pl-6 space-y-2.5 text-base sm:text-[17px] leading-[1.75] text-cocoa/90 marker:text-clay marker:font-semibold">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li className="pl-1">{children}</li>,
    number: ({ children }) => <li className="pl-1">{children}</li>,
  },
  marks: {
    strong: ({ children }) => (
      <strong className="font-semibold text-cocoa">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    underline: ({ children }) => (
      <span className="underline underline-offset-4">{children}</span>
    ),
    "strike-through": ({ children }) => (
      <s className="line-through text-stone">{children}</s>
    ),
    code: ({ children }) => (
      <code className="rounded bg-sand/70 px-1.5 py-0.5 font-mono text-[0.9em] text-clay-dark">
        {children}
      </code>
    ),
    link: ({ children, value }) => {
      const href = value?.href || "#";
      const isExternal = href.startsWith("http");
      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="font-medium text-clay underline decoration-clay/40 underline-offset-4 hover:text-clay-dark hover:decoration-clay transition-colors"
        >
          {children}
        </a>
      );
    },
  },
  types: {
    image: ({ value }: { value: any }) => {
      if (!value?.asset) return null;
      const { width, height } = getSanityImageDimensions(value.asset._ref);
      const imageUrl = urlFor(value).width(1200).auto("format").url();

      return (
        <figure className="my-8">
          <div className="overflow-hidden rounded-xl border border-cocoa/10 bg-sand/20">
            <Image
              src={imageUrl}
              alt={value.alt || "Article illustration"}
              width={width}
              height={height}
              sizes="(max-width: 768px) 100vw, 768px"
              className="w-full h-auto"
            />
          </div>
          {value.caption && (
            <figcaption className="mt-2.5 text-center text-sm text-stone">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
  },
};

export default function PortableTextBody({ value }: { value: any }) {
  if (!value) return null;
  return <PortableText value={value} components={portableTextComponents} />;
}
